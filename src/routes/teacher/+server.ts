import pool from '$lib/server/db';
import type { RequestHandler } from './$types';

async function getAbsencesForSeance(seanceId: string) {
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

  return rows as any[];
}

export const POST: RequestHandler = async ({ request }) => {
  try {
    const body = await request.json();

    const classId = body?.classId ? String(body.classId) : '';
    const requestedStudentId = body?.studentId ? String(body.studentId) : '';

    const requestedCourseId = body?.courseId ? String(body.courseId) : '';
    const requestedSeanceId = body?.seanceId ? String(body.seanceId) : '';

    const search = body?.search ? String(body.search).trim() : '';

    // Classes
    const [rowsClasses] = await pool.query(`
      SELECT ID, NOM, NUMERO_ANNEE, ANNEE_UNIVERSITAIRE
      FROM GROUPE
      ORDER BY ANNEE_UNIVERSITAIRE DESC, NUMERO_ANNEE ASC, NOM ASC
    `);

    const classes = (rowsClasses as any[]).map((r) => ({
      id: String(r.ID),
      label: [r.NOM, r.NUMERO_ANNEE ? `A${r.NUMERO_ANNEE}` : '', r.ANNEE_UNIVERSITAIRE]
        .filter(Boolean)
        .join(' - ')
    }));

    const isValidClass = classes.some((c) => c.id === classId);
    const effectiveClassId = isValidClass ? classId : (classes[0]?.id || '');

    // Courses + Seances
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

    // Absents (liste principale)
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

    // Individual student (seulement si studentId fourni)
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

    // Next seance + next absents
    let nextSeance: any = null;
    let nextAbsentsStudents: any[] = [];

    // DS lists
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
          nextAbsentsStudents = await getAbsencesForSeance(String(nextSeance.id));
        }
      }
    }

    // DS sur la séance sélectionnée (si evaluation)
    if (requestedSeanceId) {
      const [rowsSeanceEval] = await pool.query(
        `SELECT EST_EVALUATION FROM SEANCE WHERE ID = ? LIMIT 1`,
        [requestedSeanceId]
      );

      const isEval = (rowsSeanceEval as any[])?.[0]?.EST_EVALUATION === 1;
      dsAbsentsStudents = isEval ? absentsStudents : [];
    }

    // DS sur la prochaine séance (si evaluation)
    if (nextSeance?.id) {
      const [rowsNextEval] = await pool.query(
        `SELECT EST_EVALUATION FROM SEANCE WHERE ID = ? LIMIT 1`,
        [String(nextSeance.id)]
      );

      const isNextEval = (rowsNextEval as any[])?.[0]?.EST_EVALUATION === 1;
      dsNextAbsentsStudents = isNextEval ? nextAbsentsStudents : [];
    }

    // Search (sur toute la base)
    let studentSearchResults: any[] = [];

    if (search.length >= 1) {
      const like = `%${search}%`;

      const [rows] = await pool.query(
        `
        SELECT
          e.ID AS idEtudiant,
          e.ID_UTILISATEUR AS idUtilisateur,
          CONCAT(u.PRENOM, ' ', u.NOM) AS name,
          g.NOM AS groupe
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
        groupe: r.groupe ?? ''
      }));
    }
	// 🔥 DS GLOBAL — tous les étudiants absents à un DS (toutes classes)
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
		dsGlobalAbsentsStudents,

      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
