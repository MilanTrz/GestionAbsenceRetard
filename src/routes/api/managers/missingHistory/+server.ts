import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import type { absenceHistory } from '$lib/models/absenceHistory';
<<<<<<< HEAD
/**
 * Fetches the absence history for a specific promotion, including the date of the session, course name, number of absences, total number of students, and percentage of absences.
 * @param {RequestEvent} event - The incoming request event containing the promotion name in the JSON body.
 * @return {Response} A response containing the absence history for the specified promotion, or an error message if the operation fails.
 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
 */
export async function POST({ request }: RequestEvent) {
=======
import { logWithUser } from '$lib/server/logger';
export async function POST({ request, ...event }: RequestEvent) {
>>>>>>> feature/logger
	const { promotionName } = await request.json();
	try {
		const [rows] = await pool.query<RowDataPacket[]>(
			`
			SELECT 
				DATE_FORMAT(s.DATE_SEANCE, '%Y-%m-%d') AS DATE_SEANCE,
				c.INTITULE AS COURS,
				COUNT(DISTINCT a.ID) AS NOMBRE_ABSENTS,
				COUNT(DISTINCT e.ID) AS NOMBRE_ETUDIANTS,
				ROUND(
					(COUNT(DISTINCT a.ID) * 100.0) / NULLIF(COUNT(DISTINCT e.ID), 0),
					0
				) AS POURCENTAGE_ABSENTS
			FROM 
				SEANCE s
				INNER JOIN COURS c ON c.ID = s.ID_COURS
				INNER JOIN GROUPE g ON g.ID = s.ID_GROUPE
				INNER JOIN ANNEE_FORMATION af ON af.ID = g.ID_ANNEE_FORMATION
				INNER JOIN ETUDIANT e ON e.ID_GROUPE = g.ID
				LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID 
					AND s.DATE_SEANCE BETWEEN DATE(a.DEBUT_ABSENCE) AND DATE(a.FIN_ABSENCE)
			WHERE 
				af.NOM = ?  
			GROUP BY 
				s.ID, s.DATE_SEANCE, c.INTITULE
			HAVING
				COUNT(DISTINCT a.ID) > 0 
			ORDER BY 
				s.DATE_SEANCE DESC
			`,
			[promotionName]
		);
		const absenceHistory: absenceHistory[] = rows.map((r) => ({
			date: r.DATE_SEANCE,
			cours: r.COURS,
			nbAbsence: r.NOMBRE_ABSENTS,
			totalStudent: r.NOMBRE_ETUDIANTS
		}));
		logWithUser(event as RequestEvent, 'info', `Absence history data retrieved successfully for promotion ${promotionName} with ${absenceHistory.length} records.`);
		return new Response(JSON.stringify({ absenceHistory }), {
			status: 200
		});
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error retrieving absence history for promotion ${promotionName}: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
