import pool from '$lib/server/db';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { classId } = await request.json();

		// 1) Récupérer les classes
		const [rowsClasses] = await pool.query(`
			SELECT ID, NOM, NUMERO_ANNEE, ANNEE_UNIVERSITAIRE
			FROM GROUPE
			ORDER BY ANNEE_UNIVERSITAIRE DESC, NUMERO_ANNEE ASC, NOM ASC
		`);

		const classes = (rowsClasses as any[]).map((r) => ({
			id: String(r.ID),
			label: [r.NOM, r.NUMERO_ANNEE != null ? `A${r.NUMERO_ANNEE}` : '', r.ANNEE_UNIVERSITAIRE]
				.filter(Boolean)
				.join(' - ')
		}));

		const effectiveClassId = classId || classes[0]?.id || '';

		// 2) Récupérer les absences pour la classe sélectionnée
		let absentsStudents: any[] = [];
		if (effectiveClassId) {
			const [rowsAbsences] = await pool.query(
				`
				SELECT
                CONCAT(u.PRENOM, ' ', u.NOM) AS name,
                IF(a.JUSTIFIEE = b'1', 'Justifiee', 'Non justifiee') AS type,
                DATE_FORMAT(a.DEBUT_ABSENCE, '%Y-%m-%d %H:%i') AS debut,
                DATE_FORMAT(a.FIN_ABSENCE, '%Y-%m-%d %H:%i') AS fin,
                a.MOTIF AS justification
                FROM ABSENCE a
                JOIN ETUDIANT e ON e.ID = a.ID_ETUDIANT
                JOIN UTILISATEUR u ON u.ID = CAST(e.ID_UTILISATEUR AS UNSIGNED)
                WHERE e.ID_GROUPE = ?
                ORDER BY a.DEBUT_ABSENCE DESC;

				`,
				[effectiveClassId]
			);
			absentsStudents = rowsAbsences as any[];
		}

		return new Response(
			JSON.stringify({
				classes,
				selectedClassId: effectiveClassId,
				stats: { totalAbsences: 0, totalLate: 0 },
				absentsStudents,
				individualStudent: null,
				retakeDS: []
			}),
			{ status: 200 }
		);
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur', error: String(error) }), {
			status: 500
		});
	}
};
