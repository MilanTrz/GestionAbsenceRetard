import pool from '$lib/server/db.js';
import type { RowDataPacket } from 'mysql2';
import { createObjectCsvWriter } from 'csv-writer';

export async function POST({ request }) {
	const { startDate, endDate } = await request.json();
	try {
		const [studentsResult] = await pool.query<RowDataPacket[]>(`
			SELECT COUNT(DISTINCT u.ID) AS total_students
			FROM UTILISATEUR u
			INNER JOIN ETUDIANT e ON u.ID = e.ID_UTILISATEUR
			WHERE u.ROLES = 'ETUDIANT'
		`);

		const [absencesResult] = await pool.query<RowDataPacket[]>(`
			SELECT COUNT(DISTINCT abs.ID) AS total_absences
			FROM ABSENCE abs
			INNER JOIN ETUDIANT e ON abs.ID_ETUDIANT = e.ID
			${startDate && endDate ? `WHERE abs.DATE_SAISIE BETWEEN '${startDate}' AND '${endDate}'` : ''}
		`);
		const [retardsResult] = await pool.query<RowDataPacket[]>(`
			SELECT COUNT(DISTINCT ret.ID) AS total_retards
			FROM RETARD ret
			INNER JOIN ETUDIANT e ON ret.ID_ETUDIANT = e.ID
			${startDate && endDate ? `WHERE ret.DATE_SAISIE BETWEEN '${startDate}' AND '${endDate}'` : ''}
		`);

		const [notificationsResult] = await pool.query<RowDataPacket[]>(`
			SELECT COUNT(DISTINCT n.ID) AS total_notifications
			FROM NOTIFICATION n
			INNER JOIN ETUDIANT e ON n.ID_ETUDIANT = e.ID
			${startDate && endDate ? `WHERE n.DATE_NOTIFICATION BETWEEN '${startDate}' AND '${endDate}'` : ''}
		`);

		const result = {
			total_students: studentsResult[0]?.total_students || 0,
			total_absences: absencesResult[0]?.total_absences || 0,
			total_retards: retardsResult[0]?.total_retards || 0,
			total_notifications: notificationsResult[0]?.total_notifications || 0
		};

		const csvWriter = createObjectCsvWriter({
			path: 'src/lib/csvexport/global_stats.csv',
			header: [
				{ id: 'total_students', title: 'Total Étudiants' },
				{ id: 'total_absences', title: 'Total Absences' },
				{ id: 'total_retards', title: 'Total Retards' },
				{ id: 'total_notifications', title: 'Total Notifications' }
			]
		});
		await csvWriter.writeRecords([result]);
		return new Response(JSON.stringify({ message: 'Rapport global généré' }), {
			status: 200,
			headers: { 'Content-Type': 'application/json' }
		});
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur: ' + error }), {
			status: 500
		});
	}
}
