import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const studentId = url.searchParams.get('studentId');

		if (!studentId) {
			return json({ error: 'studentId is required' }, { status: 400 });
		}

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

		const [rows] = await pool.execute(notificationsQuery, [studentId]);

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
		console.error('API Error:', error);
		return json({ error: 'Failed to fetch notifications' }, { status: 500 });
	}
};
