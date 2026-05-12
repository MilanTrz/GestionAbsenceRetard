import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import { validateRequired, createErrorResponse } from '$lib/server/api-helpers';
import { logWithUser } from '$lib/server/logger';

export const GET: RequestHandler = async (event) => {
	const { url } = event.request;
	try {
		const studentId = new URL(url).searchParams.get('studentId');
		const validation = validateRequired(studentId, 'studentId');
		if (!validation.valid) return validation.response;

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

		const [rows] = await pool.execute(notificationsQuery, [validation.value]);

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
		logWithUser(
			event,
			'info',
			`Notifications for student ID ${validation.value} retrieved successfully. Total notifications: ${notifications.length}.`
		);
		return json({
			notifications,
			total: notifications.length
		});
	} catch (error) {
		logWithUser(event, 'error', `Error fetching notifications: ${error}`);
		return createErrorResponse(error, 'Failed to fetch notifications');
	}
};
