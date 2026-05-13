import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import { logWithUser } from '$lib/server/logger';

export const GET: RequestHandler = async (event) => {
	const { url } = event;
	try {
		const studentIdParam = url.searchParams.get('studentId');

		if (!studentIdParam) {
			logWithUser(event, 'warn', 'Missing studentId parameter in recent declarations request');
			return json({ error: 'studentId is required' }, { status: 400 });
		}

		const [studentRows] = await pool.query<RowDataPacket[]>(
			'SELECT ID FROM ETUDIANT WHERE ID_UTILISATEUR = ?',
			[studentIdParam]
		);

		if (studentRows.length === 0) {
			logWithUser(
				event,
				'warn',
				'Student record not found for recent declarations request | ' +
					JSON.stringify({ studentIdParam })
			);
			return json({ error: 'Student record not found' }, { status: 404 });
		}

		const studentId = studentRows[0].ID;

		const [declarations] = await pool.query<RowDataPacket[]>(
			`SELECT 
				a.id,
				a.DEBUT_ABSENCE as startDate,
				a.FIN_ABSENCE as endDate,
				a.MOTIF as motif,
				a.DATE_SAISIE as dateSaisie,
				CASE 
					WHEN a.JUSTIFIEE = 1 THEN 'Approuvée'
					WHEN j.id IS NOT NULL AND j.STATUT_VALIDATION = 0 THEN 'En attente'
					WHEN j.id IS NOT NULL AND j.STATUT_VALIDATION = 2 THEN 'Rejetée'
					ELSE 'En attente'
				END as status
			FROM ABSENCE a
			LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE
			WHERE a.ID_ETUDIANT = ?
			AND a.DATE_SAISIE >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
			ORDER BY a.DATE_SAISIE DESC
			LIMIT 10`,
			[studentId]
		);
		logWithUser(
			event,
			'info',
			'Fetched recent declarations | ' + JSON.stringify({ studentId, count: declarations.length })
		);
		return json({
			success: true,
			data: declarations
		});
	} catch (error) {
		logWithUser(
			event,
			'error',
			'Failed to fetch recent declarations | ' + JSON.stringify({ error })
		);
		const message = error instanceof Error ? error.message : String(error);
		console.error('API Error in /student/api/recent-declarations:', message);
		return json({ error: `Failed to fetch recent declarations. ${message}` }, { status: 500 });
	}
};
