import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import { validateRequired, createErrorResponse } from '$lib/server/api-helpers';
import { Logger } from '$lib/server/logger';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const studentId = url.searchParams.get('studentId');
		const validation = validateRequired(studentId, 'studentId');
		if (!validation.valid) return validation.response;

		const studentQuery = `
			SELECT ID
			FROM ETUDIANT
			WHERE ID_UTILISATEUR = ?
			LIMIT 1
		`;
		const [studentRows] = await pool.query(studentQuery, [validation.value]);
		const student = (studentRows as unknown[])[0] as Record<string, unknown> | undefined;

		if (!student?.ID) {
			Logger.warn('Student record not found when fetching notifications', { studentId: validation.value });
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
			Logger.info('Fetched notification', { notificationId: r.ID, studentId: r.ID_ETUDIANT, type: r.TYPE });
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
		Logger.info('Total notifications fetched', { count: notifications.length, studentId: actualStudentId });
		return json({
			notifications,
			total: notifications.length
		});
	} catch (error) {
		Logger.error('Failed to fetch notifications', { error });
		return createErrorResponse(error, 'Failed to fetch notifications');
	}
};
