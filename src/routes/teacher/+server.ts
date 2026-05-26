import pool from '$lib/server/db';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent, RequestHandler } from './$types';

async function getAbsencesForSeance(seanceId: string, event: RequestEvent) {
  type AbsenceRow = {
    idAbsence: string | number;
    idEtudiant: string | number;
    userId: string | number;
    name: string;
    cours: string;
    type: string;
    date: string;
    justification: string;
  };

	const [rows] = await pool.query(
		`
    SELECT DISTINCT
      a.ID AS idAbsence,
      e.ID AS idEtudiant,
      e.ID_UTILISATEUR AS userId,
      CONCAT(u.PRENOM, ' ', u.NOM) AS name,
      '-' AS cours,
      IF(a.JUSTIFIEE = b'1', 'Justifiee', 'Non justifiee') AS type,
      DATE_FORMAT(COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE), '%Y-%m-%d %H:%i') AS date,
      COALESCE(a.MOTIF, '') AS justification
    FROM ABSENCE a
    JOIN ETUDIANT e ON e.ID = a.ID_ETUDIANT
    JOIN UTILISATEUR u ON u.ID = CAST(e.ID_UTILISATEUR AS UNSIGNED)
    JOIN SEANCE s ON s.ID = ?
    WHERE
      COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE) < TIMESTAMP(s.DATE_SEANCE, s.HEURE_FIN)
      AND COALESCE(a.FIN_ABSENCE, a.DEBUT_ABSENCE, a.DATE_SAISIE) > TIMESTAMP(s.DATE_SEANCE, s.HEURE_DEBUT)
    ORDER BY COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE) DESC
    `,
		[seanceId]
	);
  const absenceRows = rows as AbsenceRow[];
	logWithUser(
		event,
		'info',
    'Fetched absences for seance : ' + JSON.stringify({ seanceId, count: absenceRows.length })
	);
  return absenceRows;
}

export const POST: RequestHandler = async (event) => {
	const { request } = event;
	try {
		const body = await request.json();

    if (body?.action === 'load-students') {
      const seanceId = body?.seanceId ? String(body.seanceId) : '';
      if (!seanceId) {
        return new Response(JSON.stringify({ error: 'seanceId requis' }), { status: 400 });
      }

      const [rowsSeance] = await pool.query(
        `SELECT ID, ID_GROUPE, DATE_SEANCE, HEURE_DEBUT, HEURE_FIN FROM SEANCE WHERE ID = ? LIMIT 1`,
        [seanceId]
      );
      const seance = (rowsSeance as any[])?.[0];
      if (!seance) {
        return new Response(JSON.stringify({ error: 'Séance introuvable' }), { status: 404 });
      }

      const [rowsStudents] = await pool.query(
        `SELECT
          e.ID AS idEtudiant,
          e.ID_UTILISATEUR AS userId,
          CONCAT(u.PRENOM, ' ', u.NOM) AS name
        FROM ETUDIANT e
        JOIN UTILISATEUR u ON u.ID = CAST(e.ID_UTILISATEUR AS UNSIGNED)
        WHERE e.ID_GROUPE = ? AND e.ABANDON = 0
        ORDER BY u.NOM ASC, u.PRENOM ASC`,
        [seance.ID_GROUPE]
      );

const statusMap = new Map<string, 'present' | 'late' | 'absent'>();

// ABSENCES
const [rowsAbsences] = await pool.query(
  `SELECT
    a.ID_ETUDIANT AS idEtudiant
  FROM ABSENCE a
  WHERE a.ID_ETUDIANT IN (
    SELECT ID
    FROM ETUDIANT
    WHERE ID_GROUPE = ?
  )
    AND COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE) < TIMESTAMP(?, ?)
    AND COALESCE(a.FIN_ABSENCE, a.DEBUT_ABSENCE, a.DATE_SAISIE) > TIMESTAMP(?, ?)`,
  [
    seance.ID_GROUPE,
    seance.DATE_SEANCE,
    seance.HEURE_FIN,
    seance.DATE_SEANCE,
    seance.HEURE_DEBUT
  ]
);

for (const r of rowsAbsences as any[]) {
  statusMap.set(String(r.idEtudiant), 'absent');
}

type StatusRow = {
  idEtudiant: string | number;
};

for (const r of rowsAbsences as StatusRow[]) {
  statusMap.set(String(r.idEtudiant), 'absent');
}

// RETARDS
const [rowsRetards] = await pool.query(
  `SELECT
    r.ID_ETUDIANT AS idEtudiant
  FROM RETARD r
  WHERE r.ID_SEANCE = ?`,
  [seanceId]
);

for (const r of rowsRetards as any[]) {
  statusMap.set(String(r.idEtudiant), 'late');
}

const students = (rowsStudents as any[]).map((s) => ({
  idEtudiant: String(s.idEtudiant),
  userId: String(s.userId),
  name: s.name,
  initialStatus: statusMap.get(String(s.idEtudiant)) ?? 'present'
}));

      logWithUser(event, 'info', `Loaded ${students.length} students for seance ${seanceId}`);
      return new Response(JSON.stringify({ students }), { status: 200 });
    }

    if (body?.action === 'save-attendance') {
      const seanceId = body?.seanceId ? String(body.seanceId) : '';
      const attendance = body?.attendance ?? [];

      if (!seanceId) {
        return new Response(JSON.stringify({ error: 'seanceId requis' }), { status: 400 });
      }

      const [rowsSeance] = await pool.query(
        `SELECT ID, DATE_SEANCE, HEURE_DEBUT, HEURE_FIN FROM SEANCE WHERE ID = ? LIMIT 1`,
        [seanceId]
      );
      const seance = (rowsSeance as any[])?.[0];
      if (!seance) {
        return new Response(JSON.stringify({ error: 'Séance introuvable' }), { status: 404 });
      }
let saved = 0;
let deleted = 0;

const dateObj = seance.DATE_SEANCE ? new Date(seance.DATE_SEANCE) : null;
const dateStr = dateObj && !isNaN(dateObj.getTime())
  ? dateObj.toISOString().slice(0, 10)
  : String(seance.DATE_SEANCE ?? '').slice(0, 10);
const debutAbsence = `${dateStr} ${seance.HEURE_DEBUT}`;
const finAbsence = `${dateStr} ${seance.HEURE_FIN}`;

const saisiePar = String(
  (event as any)?.locals?.user?.name ?? 'enseignant'
);

for (const entry of attendance) {

  const studentId = String(entry.studentId);
  const status = String(entry.status);

  if (status === 'present') {

    const [delResult] = await pool.query(
      `DELETE FROM ABSENCE
       WHERE ID_ETUDIANT = ?
         AND COALESCE(DEBUT_ABSENCE, DATE_SAISIE) < TIMESTAMP(?, ?)
         AND COALESCE(FIN_ABSENCE, DEBUT_ABSENCE, DATE_SAISIE) > TIMESTAMP(?, ?)`,
      [
        studentId,
        seance.DATE_SEANCE,
        seance.HEURE_FIN,
        seance.DATE_SEANCE,
        seance.HEURE_DEBUT
      ]
    );

    deleted += (delResult as any).affectedRows ?? 0;

    await pool.query(
  `DELETE FROM RETARD
   WHERE ID_ETUDIANT = ?
   AND ID_SEANCE = ?`,
  [studentId, seanceId]
  );

    continue;
  }

await pool.query(
  `DELETE FROM RETARD
   WHERE ID_ETUDIANT = ?
   AND ID_SEANCE = ?`,
  [studentId, seanceId]
);

// Nettoyage ancienne absence
await pool.query(
  `DELETE FROM ABSENCE
   WHERE ID_ETUDIANT = ?
     AND COALESCE(DEBUT_ABSENCE, DATE_SAISIE) < TIMESTAMP(?, ?)
     AND COALESCE(FIN_ABSENCE, DEBUT_ABSENCE, DATE_SAISIE) > TIMESTAMP(?, ?)`,
  [
    studentId,
    seance.DATE_SEANCE,
    seance.HEURE_FIN,
    seance.DATE_SEANCE,
    seance.HEURE_DEBUT
  ]
);

// RETARD
if (status === 'late') {

  await pool.query(
    `INSERT INTO RETARD
    (
      ID_ETUDIANT,
      ID_SEANCE,
      MOTIF,
      SAISIE_PAR,
      DATE_SAISIE
    )
    VALUES (?, ?, ?, ?, NOW())`,
    [
      Number(studentId),
      Number(seanceId),
      'Retard saisi par enseignant',
      saisiePar
    ]
  );

}

// ABSENCE
if (status === 'absent') {

  await pool.query(
    `INSERT INTO ABSENCE
    (
      ID_ETUDIANT,
      JUSTIFIEE,
      SAISIE_PAR,
      DEBUT_ABSENCE,
      FIN_ABSENCE
    )
    VALUES (?, ?, ?, ?, ?)`,
    [
      Number(studentId),
      0,
      saisiePar,
      debutAbsence,
      finAbsence
    ]
  );

}

saved++;

}

      logWithUser(event, 'info', `save-attendance: ${saved} insérées, ${deleted} supprimées pour seance ${seanceId}`);
      return new Response(
        JSON.stringify({ saved, deleted }),
        { status: 200 }
      );
    }

    // ── Action : programmer un rattrapage ───────────────────────────────────
    if (body?.action === 'schedule-retake') {
      const studentIds: number[] = (body?.studentIds ?? []).map(Number);
      const retakeDate: string = body?.retakeDate ? String(body.retakeDate) : '';
      const retakeTime: string = body?.retakeTime ? String(body.retakeTime) : '08:00';

      if (studentIds.length === 0) {
        return new Response(JSON.stringify({ error: 'Aucun étudiant sélectionné' }), { status: 400 });
      }
      if (!retakeDate) {
        return new Response(JSON.stringify({ error: 'Date de rattrapage requise' }), { status: 400 });
      }

      const creerPar = String((event as any)?.locals?.user?.name ?? 'enseignant');
      const motif = `Rattrapage DS prévu le ${retakeDate} à ${retakeTime}`;

      const values = studentIds.map((id) => [
        id,
        creerPar,
        retakeDate,
        motif,
        0,           // REALISEE = false
        'RATTRAPAGE_DS'
      ]);

      await pool.query(
        `INSERT INTO NOTIFICATION (ID_ETUDIANT, CREER_PAR, DATE_NOTIFICATION, MOTIF, REALISEE, TYPE)
         VALUES ?`,
        [values]
      );

      logWithUser(event, 'info', `schedule-retake: ${studentIds.length} notifications créées pour le ${retakeDate}`);
      return new Response(
        JSON.stringify({ created: studentIds.length }),
        { status: 200 }
      );
    }

    const classId = body?.classId ? String(body.classId) : '';
    const requestedStudentId = body?.studentId ? String(body.studentId) : '';
    const requestedCourseId = body?.courseId ? String(body.courseId) : '';
    const requestedSeanceId = body?.seanceId ? String(body.seanceId) : '';
    const search = body?.search ? String(body.search).trim() : '';

		const [rowsClasses] = await pool.query(`
      SELECT ID, NOM, NUMERO_ANNEE
      FROM GROUPE
      ORDER BY NUMERO_ANNEE ASC, NOM ASC
    `);

		const classes = (rowsClasses as any[]).map((r) => ({
			id: String(r.ID),
			label: [r.NOM, r.NUMERO_ANNEE ? `A${r.NUMERO_ANNEE}` : ''].filter(Boolean).join(' - ')
		}));

		const isValidClass = classes.some((c) => c.id === classId);
		const effectiveClassId = isValidClass ? classId : classes[0]?.id || '';

		let courses: any[] = [];
		let seances: any[] = [];

		if (effectiveClassId) {
			const [rowsCourses] = await pool.query(
				`
        SELECT DISTINCT c.ID AS id, c.INTITULE AS label
        FROM SEANCE s
        JOIN COURS c ON c.ID = s.ID_COURS
        WHERE s.ID_GROUPE = ?
        ORDER BY c.INTITULE ASC
        `,
				[effectiveClassId]
			);

			courses = (rowsCourses as any[]).map((r) => ({
				id: String(r.id),
				label: r.label
			}));

			const courseOrNull = requestedCourseId || null;

			const [rowsSeances] = await pool.query(
				`
        SELECT
          s.ID AS id,
          CONCAT(
            DATE_FORMAT(s.DATE_SEANCE, '%Y-%m-%d'),
            ' ',
            TIME_FORMAT(s.HEURE_DEBUT, '%H:%i'),
            ' - ',
            TIME_FORMAT(s.HEURE_FIN, '%H:%i')
          ) AS label
        FROM SEANCE s
        WHERE s.ID_GROUPE = ?
          AND (? IS NULL OR s.ID_COURS = ?)
        ORDER BY s.DATE_SEANCE DESC, s.HEURE_DEBUT DESC
        `,
				[effectiveClassId, courseOrNull, courseOrNull]
			);

			seances = (rowsSeances as any[]).map((r) => ({
				id: String(r.id),
				label: r.label
			}));
		}

		let absentsStudents: any[] = [];
		if (effectiveClassId) {
			const params: any[] = [];
			let joinSeance = '';
			let whereExtra = '';

			if (requestedSeanceId) {
				joinSeance = `JOIN SEANCE s ON s.ID = ?`;
				params.push(requestedSeanceId);

				whereExtra = `
          AND COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE) < TIMESTAMP(s.DATE_SEANCE, s.HEURE_FIN)
          AND COALESCE(a.FIN_ABSENCE, a.DEBUT_ABSENCE, a.DATE_SAISIE) > TIMESTAMP(s.DATE_SEANCE, s.HEURE_DEBUT)
        `;
			} else if (requestedCourseId) {
				joinSeance = `JOIN SEANCE s ON s.ID_GROUPE = e.ID_GROUPE AND s.ID_COURS = ?`;
				params.push(requestedCourseId);

				whereExtra = `
          AND COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE) < TIMESTAMP(s.DATE_SEANCE, s.HEURE_FIN)
          AND COALESCE(a.FIN_ABSENCE, a.DEBUT_ABSENCE, a.DATE_SAISIE) > TIMESTAMP(s.DATE_SEANCE, s.HEURE_DEBUT)
        `;
			}

			params.push(effectiveClassId);

			const [rowsAbsences] = await pool.query(
				`
        SELECT DISTINCT
          a.ID AS idAbsence,
          e.ID AS idEtudiant,
          e.ID_UTILISATEUR AS userId,
          CONCAT(u.PRENOM, ' ', u.NOM) AS name,
          '-' AS cours,
          IF(a.JUSTIFIEE = b'1', 'Justifiee', 'Non justifiee') AS type,
          DATE_FORMAT(COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE), '%Y-%m-%d %H:%i') AS date,
          COALESCE(a.MOTIF, '') AS justification
        FROM ABSENCE a
        JOIN ETUDIANT e ON e.ID = a.ID_ETUDIANT
        JOIN UTILISATEUR u ON u.ID = CAST(e.ID_UTILISATEUR AS UNSIGNED)
        ${joinSeance}
        WHERE e.ID_GROUPE = ?
        ${whereExtra}
        ORDER BY COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE) DESC
        `,
				params
			);

			absentsStudents = rowsAbsences as any[];
		}

		let individualStudent = null;
		const studentId = requestedStudentId;

		if (studentId) {
			const [profile] = await pool.query(
				`
        SELECT
          e.ID AS id,
          e.ID_UTILISATEUR AS userId,
          CONCAT(u.PRENOM, ' ', u.NOM) AS name,
          u.EMAIL_UNIVERSITAIRE AS email,
          g.NOM AS classe,
          COUNT(a.ID) AS totalAbsences,
          SUM(a.JUSTIFIEE = b'0') AS unjustifiedAbsences
        FROM ETUDIANT e
        JOIN UTILISATEUR u ON u.ID = CAST(e.ID_UTILISATEUR AS UNSIGNED)
        JOIN GROUPE g ON g.ID = e.ID_GROUPE
        LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID
        WHERE e.ID = ?
        GROUP BY e.ID, e.ID_UTILISATEUR, u.PRENOM, u.NOM, u.EMAIL_UNIVERSITAIRE, g.NOM
        `,
				[studentId]
			);

			const p = (profile as any[])?.[0];

			if (p) {
				const [history] = await pool.query(
					`
          SELECT
            DATE_FORMAT(COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE), '%Y-%m-%d %H:%i') AS date,
            COALESCE(
              GROUP_CONCAT(DISTINCT c.INTITULE ORDER BY c.INTITULE SEPARATOR ', '),
              '-'
            ) AS cours,
            'ABSENCE' AS type,
            IF(a.JUSTIFIEE = b'1', 'Justifiee', 'Non justifiee') AS statut,
            COALESCE(a.MOTIF, '') AS justification,
            CASE
              WHEN SUM(CASE WHEN s.EST_EVALUATION = 1 THEN 1 ELSE 0 END) > 0 THEN 1
              ELSE 0
            END AS ds
          FROM ABSENCE a
          JOIN ETUDIANT e ON e.ID = a.ID_ETUDIANT
          LEFT JOIN SEANCE s
            ON s.ID_GROUPE = e.ID_GROUPE
            AND COALESCE(a.DEBUT_ABSENCE, a.FIN_ABSENCE) IS NOT NULL
            AND COALESCE(a.DEBUT_ABSENCE, a.FIN_ABSENCE) < TIMESTAMP(s.DATE_SEANCE, s.HEURE_FIN)
            AND COALESCE(a.FIN_ABSENCE, a.DEBUT_ABSENCE) > TIMESTAMP(s.DATE_SEANCE, s.HEURE_DEBUT)
          LEFT JOIN COURS c ON c.ID = s.ID_COURS
          WHERE a.ID_ETUDIANT = ?
          GROUP BY a.ID
          ORDER BY COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE) DESC
          `,
					[studentId]
				);

				const dsToCatchUp = (history as any[]).reduce(
					(acc, row) => acc + (Number(row.ds) === 1 ? 1 : 0),
					0
				);

				individualStudent = {
					id: String(p.id),
					userId: String(p.userId),
					name: p.name,
					classe: p.classe,
					email: p.email,
					stats: {
						totalAbsences: Number(p.totalAbsences),
						unjustifiedAbsences: Number(p.unjustifiedAbsences),
						dsToCatchUp
					},
					absences: history
				};
			}
		}

		let nextSeance: any = null;
		let nextAbsentsStudents: any[] = [];

		let dsAbsentsStudents: any[] = [];
		let dsNextAbsentsStudents: any[] = [];

		if (effectiveClassId && requestedSeanceId) {
			const [rowsSelected] = await pool.query(
				`
        SELECT
          ID,
          ID_GROUPE,
          TIMESTAMP(DATE_SEANCE, HEURE_DEBUT) AS start_ts
        FROM SEANCE
        WHERE ID = ?
        LIMIT 1
        `,
				[requestedSeanceId]
			);

			const selected = (rowsSelected as any[])?.[0];

			if (selected) {
				const params: any[] = [selected.ID_GROUPE, selected.start_ts];
				let courseFilter = '';

				if (requestedCourseId) {
					courseFilter = ' AND ID_COURS = ? ';
					params.push(requestedCourseId);
				}

				const [rowsNext] = await pool.query(
					`
          SELECT
            ID AS id,
            CONCAT(
              DATE_FORMAT(DATE_SEANCE, '%Y-%m-%d'),
              ' ',
              TIME_FORMAT(HEURE_DEBUT, '%H:%i'),
              ' - ',
              TIME_FORMAT(HEURE_FIN, '%H:%i')
            ) AS label
          FROM SEANCE
          WHERE ID_GROUPE = ?
            AND TIMESTAMP(DATE_SEANCE, HEURE_DEBUT) > ?
            ${courseFilter}
          ORDER BY DATE_SEANCE ASC, HEURE_DEBUT ASC
          LIMIT 1
          `,
					params
				);

				nextSeance = (rowsNext as any[])?.[0] ?? null;

				if (nextSeance?.id) {
					nextAbsentsStudents = await getAbsencesForSeance(String(nextSeance.id), event);
				}
			}
		}

		if (requestedSeanceId) {
			const [rowsSeanceEval] = await pool.query(
				`SELECT EST_EVALUATION FROM SEANCE WHERE ID = ? LIMIT 1`,
				[requestedSeanceId]
			);

			const isEval = (rowsSeanceEval as any[])?.[0]?.EST_EVALUATION === 1;
			dsAbsentsStudents = isEval ? absentsStudents : [];
		}

		if (nextSeance?.id) {
			const [rowsNextEval] = await pool.query(
				`SELECT EST_EVALUATION FROM SEANCE WHERE ID = ? LIMIT 1`,
				[String(nextSeance.id)]
			);

			const isNextEval = (rowsNextEval as any[])?.[0]?.EST_EVALUATION === 1;
			dsNextAbsentsStudents = isNextEval ? nextAbsentsStudents : [];
		}

		let studentSearchResults: any[] = [];

		if (search.length >= 1) {
			const like = `%${search}%`;

			const [rows] = await pool.query(
				`
    SELECT
      e.ID AS idEtudiant,
      e.ID_UTILISATEUR AS idUtilisateur,
      CONCAT(u.PRENOM, ' ', u.NOM) AS name,
      g.NOM AS classe
    FROM ETUDIANT e
    JOIN UTILISATEUR u ON u.ID = CAST(e.ID_UTILISATEUR AS UNSIGNED)
    LEFT JOIN GROUPE g ON g.ID = e.ID_GROUPE
    WHERE
      u.PRENOM LIKE ?
      OR u.NOM LIKE ?
      OR CONCAT(u.PRENOM, ' ', u.NOM) LIKE ?
      OR CAST(e.ID AS CHAR) LIKE ?
      OR CAST(u.ID AS CHAR) LIKE ?
      OR CAST(e.ID_UTILISATEUR AS CHAR) LIKE ?
    ORDER BY u.NOM ASC, u.PRENOM ASC
    LIMIT 10
    `,
				[like, like, like, like, like, like]
			);

			studentSearchResults = (rows as any[]).map((r) => ({
				idEtudiant: String(r.idEtudiant),
				idUtilisateur: String(r.idUtilisateur),
				name: r.name,
				classe: r.classe ?? ''
			}));
		}

		let dsGlobalAbsentsStudents: any[] = [];

		const [rowsDsGlobal] = await pool.query(
			`
  SELECT DISTINCT
    a.ID AS idAbsence,
    e.ID AS idEtudiant,
    e.ID_UTILISATEUR AS userId,
    CONCAT(u.PRENOM, ' ', u.NOM) AS name,
    DATE_FORMAT(COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE), '%Y-%m-%d %H:%i') AS date,
    IF(a.JUSTIFIEE = b'1', 'Justifiee', 'Non justifiee') AS type,
    COALESCE(a.MOTIF, '') AS justification
  FROM ABSENCE a
  JOIN ETUDIANT e ON e.ID = a.ID_ETUDIANT
  JOIN UTILISATEUR u ON u.ID = CAST(e.ID_UTILISATEUR AS UNSIGNED)
  JOIN SEANCE s
    ON s.ID_GROUPE = e.ID_GROUPE
    AND s.EST_EVALUATION = 1
    AND COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE) < TIMESTAMP(s.DATE_SEANCE, s.HEURE_FIN)
    AND COALESCE(a.FIN_ABSENCE, a.DEBUT_ABSENCE, a.DATE_SAISIE) > TIMESTAMP(s.DATE_SEANCE, s.HEURE_DEBUT)
  ORDER BY COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE) DESC
  `
		);

		dsGlobalAbsentsStudents = rowsDsGlobal as any[];

		logWithUser(event, 'info', 'Fetched teacher dashboard data');
		return new Response(
			JSON.stringify({
				classes,
				selectedClassId: effectiveClassId,

				courses,
				selectedCourseId: requestedCourseId ? String(requestedCourseId) : '',

				seances,
				selectedSeanceId: requestedSeanceId ? String(requestedSeanceId) : '',

				absentsStudents,
				nextSeance,
				nextAbsentsStudents,

				dsAbsentsStudents,
				dsNextAbsentsStudents,

				individualStudent,

				studentSearchResults,
				dsGlobalAbsentsStudents
			}),

			{ status: 200, headers: { 'Content-Type': 'application/json' } }
		);
	} catch (error) {
		logWithUser(event, 'error', 'Error in teacher data handler : ' + error);
		console.error(error);
		return new Response(JSON.stringify({ error: String(error) }), {
			status: 500,
			headers: { 'Content-Type': 'application/json' }
		});
	}
};
