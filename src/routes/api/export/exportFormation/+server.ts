import pool from '$lib/server/db.js';
import type { RowDataPacket } from 'mysql2';
import { createObjectCsvWriter } from 'csv-writer';

export async function POST({ request }) {
	const { startDate, endDate } = await request.json();
	try {
		const [formationStats] = await pool.query<RowDataPacket[]>(`
			SELECT
				f.NOM AS formation_name,
				COUNT(DISTINCT u.ID) AS total_students,
				COUNT(DISTINCT abs.ID) AS total_absences,
				COUNT(DISTINCT ret.ID) AS total_retards,
				COUNT(DISTINCT n.ID) AS total_notifications
			FROM FORMATION f
			LEFT JOIN ANNEE_FORMATION af ON f.ID = af.ID_FORMATION
			LEFT JOIN GROUPE g ON af.ID = g.ID_ANNEE_FORMATION
			LEFT JOIN ETUDIANT e ON g.ID = e.ID_GROUPE
			LEFT JOIN UTILISATEUR u ON e.ID_UTILISATEUR = u.ID
			LEFT JOIN ABSENCE abs ON e.ID = abs.ID_ETUDIANT
			LEFT JOIN RETARD ret ON e.ID = ret.ID_ETUDIANT
			LEFT JOIN NOTIFICATION n ON e.ID = n.ID_ETUDIANT
			WHERE u.ROLES = 'ETUDIANT' OR u.ID IS NULL
			${startDate && endDate ? `AND (abs.DATE_SAISIE BETWEEN '${startDate}' AND '${endDate}' OR ret.DATE_SAISIE BETWEEN '${startDate}' AND '${endDate}' OR n.DATE_NOTIFICATION BETWEEN '${startDate}' AND '${endDate}')` : ''}
			GROUP BY f.ID, f.NOM
		`);

		const csvWriter = createObjectCsvWriter({
			path: 'src/lib/csvexport/formation_stats.csv',
			header: [
				{ id: 'formation_name', title: 'Formation' },
				{ id: 'total_students', title: 'Total Étudiants' },
				{ id: 'total_absences', title: 'Total Absences' },
				{ id: 'total_retards', title: 'Total Retards' },
				{ id: 'total_notifications', title: 'Total Notifications' }
			]
		});
		await csvWriter.writeRecords(formationStats);
		return new Response(JSON.stringify({ message: 'Rapport par formation généré' }), {
			status: 200,
			headers: { 'Content-Type': 'application/json' }
		});
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur: ' + error }), {
			status: 500
		});
	}
}
