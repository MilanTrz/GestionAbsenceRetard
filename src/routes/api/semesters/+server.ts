import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import { validateRequired, createErrorResponse } from '$lib/server/api-helpers';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const studentId = url.searchParams.get('studentId');
		const validation = validateRequired(studentId, 'studentId');
		if (!validation.valid) return validation.response;

		// Récupérer l'année universitaire et le groupe de l'étudiant
		const query = `
			SELECT DISTINCT
				g.ANNEE_UNIVERSITAIRE as annee_universitaire
			FROM ETUDIANT e
			JOIN GROUPE g ON e.ID_GROUPE = g.ID
			WHERE e.ID_UTILISATEUR = ?
			ORDER BY g.ANNEE_UNIVERSITAIRE DESC
		`;

		const [rows] = await pool.query<RowDataPacket[]>(query, [validation.value]);

		// Si aucune année n'est trouvée, indiquer que l'étudiant n'est pas dans une formation
		if (!rows || rows.length === 0) {
			return json({
				semesters: [],
				message: "Vous n'êtes actuellement inscrit dans aucune année de formation"
			});
		}

		// Générer les semestres pour chaque année universitaire
		const semesters = rows.flatMap((row) => {
			const year = row.annee_universitaire;
			const nextYear = parseInt(year) + 1;
			return [
				{
					id: `S1-${year}`,
					label: `Semestre 1 - ${year}/${nextYear}`,
					year: year,
					semester: 1
				},
				{
					id: `S2-${year}`,
					label: `Semestre 2 - ${year}/${nextYear}`,
					year: year,
					semester: 2
				}
			];
		});

		return json({ semesters });
	} catch (error) {
		return createErrorResponse(error, 'Error fetching semesters');
	}
};
