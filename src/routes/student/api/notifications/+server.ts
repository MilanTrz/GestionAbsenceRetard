import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import { validateRequired, createErrorResponse } from '$lib/server/api-helpers';

export const GET: RequestHandler = async ({ url }) => {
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

		// Fetch recent notifications for the student (last 10)
		const notificationsQuery = `
			SELECT 
				ID,
				ID_ETUDIANT,
				CREER_PAR,
				DATE_NOTIFICATION,
				MOTIF,
				REALISEE,
				COMPTE_RENDU,
				TYPE
			FROM NOTIFICATION
			WHERE ID_ETUDIANT = ?
			ORDER BY DATE_NOTIFICATION DESC
			LIMIT 10
		`;

		const [rows] = await pool.execute(notificationsQuery, [actualStudentId]);

		// Format response
		const notifications = (rows as unknown[]).map((row: unknown) => {
			const r = row as Record<string, unknown>;
			return {
				id: r.ID,
				studentId: r.ID_ETUDIANT,
				createdBy: r.CREER_PAR,
				dateNotification: r.DATE_NOTIFICATION,
				motif: r.MOTIF,
				realisee: r.REALISEE === 1,
				compteRendu: r.COMPTE_RENDU,
				type: r.TYPE
			};
		});

		return json({
			notifications,
			total: notifications.length
		});
	} catch (error) {
		return createErrorResponse(error, 'Failed to fetch notifications');
	}
};
