import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import { validateRequired, createErrorResponse } from '$lib/server/api-helpers';

export const POST: RequestHandler = async ({ request, url }) => {
	try {
		const studentId = url.searchParams.get('studentId');
		const validation = validateRequired(studentId, 'studentId');
		if (!validation.valid) return validation.response;

		// Get the actual student ID from ETUDIANT table using ID_UTILISATEUR
		const studentQuery = `
			SELECT ID
			FROM ETUDIANT
			WHERE ID_UTILISATEUR = ?
			LIMIT 1
		`;
		const [studentRows] = await pool.query(studentQuery, [validation.value]);
		const student = (studentRows as unknown[])[0] as Record<string, unknown> | undefined;
		
		if (!student?.ID) {
			return json({ error: 'Student record not found' }, { status: 404 });
		}
		
		const actualStudentId = student.ID;

		const data = await request.json();
		const { type, startDate, endDate, motif, description } = data;

		if (!type || !startDate || !motif) {
			return json({ error: 'Missing required fields: type, startDate, motif' }, { status: 400 });
		}

		if (type === 'Absence' && !endDate) {
			return json({ error: 'endDate is required for Absence type' }, { status: 400 });
		}

		// Insert declaration into database
		const insertQuery = `
			INSERT INTO DECLARATION (ID_ETUDIANT, TYPE_DECLARATION, DATE_DEBUT, DATE_FIN, MOTIF, DESCRIPTION, DATE_SAISIE, STATUT)
			VALUES (?, ?, ?, ?, ?, ?, NOW(), 'En attente')
		`;

		const [result] = await pool.query(insertQuery, [
			actualStudentId,
			type,
			startDate,
			type === 'Absence' ? endDate : startDate,
			motif,
			description || null
		]);

		const insertResult = result as { insertId: number };
		return json({
			id: insertResult.insertId,
			type,
			startDate,
			endDate: type === 'Absence' ? endDate : startDate,
			motif,
			description,
			status: 'En attente',
			dateRecorded: new Date().toISOString()
		});
	} catch (error) {
		return createErrorResponse(error, 'Failed to create declaration');
	}
};
