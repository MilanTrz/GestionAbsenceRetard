import pool from '$lib/server/db.js';
import type { RowDataPacket } from 'mysql2';
import { createObjectCsvStringifier } from 'csv-writer';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from './$types';

export async function POST({ request, ...event }: RequestEvent) {
	const { startDate, endDate } = await request.json();
	try {
		const hasDateRange = Boolean(startDate && endDate);
		const dateFilter = hasDateRange ? 'WHERE DATE_SAISIE BETWEEN ? AND ?' : '';
		const dateParams = hasDateRange ? [startDate, endDate] : [];

		const [studentsResult] = await pool.query<RowDataPacket[]>(`
			SELECT COUNT(DISTINCT u.ID) AS total_students
			FROM UTILISATEUR u
			INNER JOIN ETUDIANT e ON u.ID = e.ID_UTILISATEUR
			WHERE u.ROLES = 'ETUDIANT'
		`);

		const [absencesResult] = await pool.query<RowDataPacket[]>(
			`
			SELECT COUNT(DISTINCT abs.ID) AS total_absences
			FROM ABSENCE abs
			INNER JOIN ETUDIANT e ON abs.ID_ETUDIANT = e.ID
			${dateFilter.replace('DATE_SAISIE', 'abs.DATE_SAISIE')}
		`,
			dateParams
		);
		const [retardsResult] = await pool.query<RowDataPacket[]>(
			`
			SELECT COUNT(DISTINCT ret.ID) AS total_retards
			FROM RETARD ret
			INNER JOIN ETUDIANT e ON ret.ID_ETUDIANT = e.ID
			${dateFilter.replace('DATE_SAISIE', 'ret.DATE_SAISIE')}
		`,
			dateParams
		);

		const [notificationsResult] = await pool.query<RowDataPacket[]>(
			`
			SELECT COUNT(DISTINCT n.ID) AS total_notifications
			FROM NOTIFICATION n
			INNER JOIN ETUDIANT e ON n.ID_ETUDIANT = e.ID
			${hasDateRange ? 'WHERE n.DATE_NOTIFICATION BETWEEN ? AND ?' : ''}
		`,
			dateParams
		);

		const result = {
			total_students: studentsResult[0]?.total_students || 0,
			total_absences: absencesResult[0]?.total_absences || 0,
			total_retards: retardsResult[0]?.total_retards || 0,
			total_notifications: notificationsResult[0]?.total_notifications || 0
		};

		const csvWriter = createObjectCsvStringifier({
			header: [
				{ id: 'total_students', title: 'Total Étudiants' },
				{ id: 'total_absences', title: 'Total Absences' },
				{ id: 'total_retards', title: 'Total Retards' },
				{ id: 'total_notifications', title: 'Total Notifications' }
			]
		});
		const csvContent = csvWriter.getHeaderString() + csvWriter.stringifyRecords([result]);
		logWithUser(
			event as RequestEvent,
			'info',
			`CSV export generated successfully for global stats between ${startDate} and ${endDate}`
		);
		return new Response(csvContent, {
			status: 200,
			headers: {
				'Content-Type': 'text/csv; charset=utf-8',
				'Content-Disposition': 'attachment; filename="global_stats.csv"'
			}
		});
	} catch (error) {
		logWithUser(
			event as RequestEvent,
			'error',
			`Error generating CSV export for global stats between ${startDate} and ${endDate}: ${error}`
		);
		return new Response(JSON.stringify({ message: 'Erreur serveur: ' + error }), {
			status: 500
		});
	}
}
