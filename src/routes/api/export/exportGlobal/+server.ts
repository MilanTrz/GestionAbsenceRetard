import pool from '$lib/server/db.js';
import { createObjectCsvWriter } from 'csv-writer';

export async function POST({ request }) {
	const { startDate, endDate } = await request.json();
	try {
		const result = await pool.query(`
			SELECT
				COUNT(DISTINCT u.ID) AS total_students,
				COUNT(DISTINCT abs.ID) AS total_absences,
				COUNT(DISTINCT ret.ID) AS total_retards,
				COUNT(DISTINCT n.ID) AS total_notifications
			FROM UTILISATEUR u
			INNER JOIN ETUDIANT e ON u.ID = e.ID_UTILISATEUR
			LEFT JOIN ABSENCE abs ON e.ID = abs.ID_ETUDIANT
			LEFT JOIN RETARD ret ON e.ID = ret.ID_ETUDIANT
			LEFT JOIN NOTIFICATION n ON e.ID = n.ID_ETUDIANT
			WHERE u.ROLES = 'ETUDIANT'
			${startDate && endDate ? `AND (abs.DATE_SAISIE BETWEEN '${startDate}' AND '${endDate}' OR ret.DATE_SAISIE BETWEEN '${startDate}' AND '${endDate}' OR n.DATE_NOTIFICATION BETWEEN '${startDate}' AND '${endDate}')` : ''}
		`);

		const csvWriter = createObjectCsvWriter({
			path: 'src/lib/csvexport/global_stats.csv',
			header: [
				{ id: 'total_students', title: 'Total Étudiants' },
				{ id: 'total_absences', title: 'Total Absences' },
				{ id: 'total_retards', title: 'Total Retards' },
				{ id: 'total_notifications', title: 'Total Notifications' }
			]
		});
		await csvWriter.writeRecords(result[0] ? [result[0]] : []);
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
