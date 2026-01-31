import pool from '$lib/server/db';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();
		const classId = body?.classId;
		const requestedStudentId = body?.studentId;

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

		const effectiveClassId = classId || classes[0]?.id || '';

		// Absents
		let absentsStudents: any[] = [];
		if (effectiveClassId) {
			const [rowsAbsences] = await pool.query(
				`
				SELECT
					e.ID AS idEtudiant,
					e.ID_UTILISATEUR AS userId,
					CONCAT(u.PRENOM, ' ', u.NOM) AS name,
					'-' AS cours,
					IF(a.JUSTIFIEE = b'1', 'Justifiee', 'Non justifiee') AS type,
					DATE_FORMAT(COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE), '%Y-%m-%d %H:%i') AS date,
					COALESCE(a.MOTIF, '') AS justification
				FROM ABSENCE a
				JOIN ETUDIANT e ON e.ID = a.ID_ETUDIANT
				JOIN UTILISATEUR u ON u.ID = e.ID_UTILISATEUR
				WHERE e.ID_GROUPE = ?
				ORDER BY COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE) DESC
				`,
				[effectiveClassId]
			);
			absentsStudents = rowsAbsences as any[];
		}

		// Élève individuel
		let individualStudent = null;
		let studentId = requestedStudentId;

		if (!studentId && absentsStudents.length > 0) {
			studentId = absentsStudents[0].idEtudiant;
		}

		if (studentId) {
			const [profile] = await pool.query(
				`
				SELECT
					e.ID AS id,
					CONCAT(u.PRENOM, ' ', u.NOM) AS name,
					u.EMAIL_UNIVERSITAIRE AS email,
					g.NOM AS classe,
					COUNT(a.ID) AS totalAbsences,
					SUM(a.JUSTIFIEE = b'0') AS unjustifiedAbsences
				FROM ETUDIANT e
				JOIN UTILISATEUR u ON u.ID = e.ID_UTILISATEUR
				JOIN GROUPE g ON g.ID = e.ID_GROUPE
				LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID
				WHERE e.ID = ?
				GROUP BY e.ID, u.PRENOM, u.NOM, u.EMAIL_UNIVERSITAIRE, g.NOM
				`,
				[studentId]
			);

			const p = (profile as any[])?.[0];

			if (p) {
				const [history] = await pool.query(
					`
					SELECT
						DATE_FORMAT(COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE), '%Y-%m-%d %H:%i') AS date,
						'-' AS cours,
						'ABSENCE' AS type,
						IF(a.JUSTIFIEE = b'1', 'Justifiee', 'Non justifiee') AS statut,
						COALESCE(a.MOTIF, '') AS justification,
						'' AS action
					FROM ABSENCE a
					WHERE a.ID_ETUDIANT = ?
					ORDER BY COALESCE(a.DEBUT_ABSENCE, a.DATE_SAISIE) DESC
					`,
					[studentId]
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
						dsToCatchUp: 0
					},
					absences: history
				};
			}
		}

		return new Response(
			JSON.stringify({
				classes,
				selectedClassId: effectiveClassId,
				absentsStudents,
				individualStudent
			}),
			{ status: 200, headers: { 'Content-Type': 'application/json' } }
		);
	} catch (error) {
		console.error(error);
		return new Response(JSON.stringify({ error: String(error) }), { status: 500 });
	}
};
