import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import { validateRequired, createErrorResponse } from '$lib/server/api-helpers';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from './$types';

export const GET: RequestHandler = async ({ url, ...event }) => {
	try {
		const studentId = url.searchParams.get('studentId');
		const validation = validateRequired(studentId, 'studentId');
		if (!validation.valid) return validation.response;

		const query = `
			SELECT DISTINCT
				g.NUMERO_ANNEE as numero_annee,
				af.ANNEE_UNIVERSITAIRE as annee_universitaire,
				af.NOM as nom_annee_formation
			FROM ETUDIANT e
			JOIN GROUPE g ON e.ID_GROUPE = g.ID
			LEFT JOIN ANNEE_FORMATION af ON g.ID_ANNEE_FORMATION = af.ID
			WHERE e.ID_UTILISATEUR = ?
			ORDER BY af.ANNEE_UNIVERSITAIRE ASC, g.NUMERO_ANNEE ASC
		`;

		const [rows] = await pool.query<RowDataPacket[]>(query, [validation.value]);

		if (!rows || rows.length === 0) {
			return json({
				semesters: [],
				message: "Vous n'êtes actuellement inscrit dans aucune année de formation"
			});
		}

		const semesters = rows.flatMap((row, index) => {
			const semesterStart = index * 2 + 1;
			return [
				{
					id: `S${semesterStart}`,
					label: `Semestre ${semesterStart}`,
					year: row.annee_universitaire,
					numero_annee: row.numero_annee,
					semester: semesterStart
				},
				{
					id: `S${semesterStart + 1}`,
					label: `Semestre ${semesterStart + 1}`,
					year: row.annee_universitaire,
					numero_annee: row.numero_annee,
					semester: semesterStart + 1
				}
			];
		});
		logWithUser(
			event as RequestEvent,
			'info',
			`Semesters for student ID ${validation.value} retrieved successfully. Total semesters: ${semesters.length}.`
		);
		return json({ semesters });
	} catch (error) {
		logWithUser(
			event as RequestEvent,
			'error',
			`Error fetching semesters for student ID : ${error}`
		);
		return createErrorResponse(error, 'Error fetching semesters');
	}
};
