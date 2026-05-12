import pool from '$lib/server/db.js';
import type { RowDataPacket } from 'mysql2';
import { createObjectCsvStringifier } from 'csv-writer';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from './$types';

export async function POST({ request, ...event }: RequestEvent) {
	const { formation, startDate, endDate } = await request.json();
	try {
		const hasDateRange = Boolean(startDate && endDate);
		const absencesDateFilter = hasDateRange ? 'AND abs.DATE_SAISIE BETWEEN ? AND ?' : '';
		const retardsDateFilter = hasDateRange ? 'AND ret.DATE_SAISIE BETWEEN ? AND ?' : '';
		const notificationsDateFilter = hasDateRange ? 'AND n.DATE_NOTIFICATION BETWEEN ? AND ?' : '';
		const formationFilter = formation && formation.trim() !== '' ? 'AND f.NOM = ?' : '';
		const queryParams: Array<string> = [];

		if (hasDateRange) {
			queryParams.push(startDate, endDate, startDate, endDate, startDate, endDate);
		}

		if (formationFilter) {
			queryParams.push(formation);
		}

		const [formationStats] = await pool.query<RowDataPacket[]>(
			`
			SELECT
				f.NOM AS formation_name,
				COUNT(DISTINCT e.ID_UTILISATEUR) AS total_students,
				COUNT(DISTINCT abs.ID) AS total_absences,
				COUNT(DISTINCT ret.ID) AS total_retards,
				COUNT(DISTINCT n.ID) AS total_notifications
			FROM FORMATION f
			LEFT JOIN ANNEE_FORMATION af ON f.ID = af.ID_FORMATION
			LEFT JOIN GROUPE g ON af.ID = g.ID_ANNEE_FORMATION
			LEFT JOIN ETUDIANT e ON g.ID = e.ID_GROUPE
			LEFT JOIN UTILISATEUR u ON e.ID_UTILISATEUR = u.ID
			LEFT JOIN ABSENCE abs ON e.ID = abs.ID_ETUDIANT ${absencesDateFilter}
			LEFT JOIN RETARD ret ON e.ID = ret.ID_ETUDIANT ${retardsDateFilter}
			LEFT JOIN NOTIFICATION n ON e.ID = n.ID_ETUDIANT ${notificationsDateFilter}
			WHERE (u.ROLES = 'ETUDIANT' OR u.ID IS NULL) ${formationFilter}
			GROUP BY f.ID, f.NOM
		`,
			queryParams
		);

		const csvWriter = createObjectCsvStringifier({
			header: [
				{ id: 'formation_name', title: 'Formation' },
				{ id: 'total_students', title: 'Total Etudiants' },
				{ id: 'total_absences', title: 'Total Absences' },
				{ id: 'total_retards', title: 'Total Retards' },
				{ id: 'total_notifications', title: 'Total Notifications' }
			]
		});
		const csvContent = csvWriter.getHeaderString() + csvWriter.stringifyRecords(formationStats);
		logWithUser(
			event as RequestEvent,
			'info',
			`CSV export generated successfully for formation ${formation} between ${startDate} and ${endDate}`
		);
		return new Response(csvContent, {
			status: 200,
			headers: {
				'Content-Type': 'text/csv; charset=utf-8',
				'Content-Disposition': 'attachment; filename="formation_stats.csv"'
			}
		});
	} catch (error) {
		logWithUser(
			event as RequestEvent,
			'error',
			`Error generating CSV export for formation ${formation} between ${startDate} and ${endDate}: ${error}`
		);
		return new Response(JSON.stringify({ message: 'Erreur serveur: ' + error }), {
			status: 500
		});
	}
}
