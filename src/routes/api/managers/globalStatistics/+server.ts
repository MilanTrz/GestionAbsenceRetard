import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
<<<<<<< HEAD
/**
 * Fetches global statistics for a specific promotion, including the total number of absences, total number of latenesses, and attendance rate.
 * @param {RequestEvent} event - The incoming request event containing the promotion name in the JSON body.
 * @return {Response} A response containing the global statistics for the specified promotion, or an error message if the operation fails.
 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
 */
export async function POST({ request }: RequestEvent) {
=======
import { logWithUser } from '$lib/server/logger';

export async function POST({ request, ...event }: RequestEvent) {
>>>>>>> feature/logger
	const { promotionName } = await request.json();

	try {
		const [stats] = await pool.query<RowDataPacket[]>(
			`
			SELECT 
				COUNT(DISTINCT a.ID) AS NOMBRE_ABSENCES,
				COUNT(DISTINCT r.ID) AS NOMBRE_RETARDS,
				ROUND(
					(COUNT(CASE WHEN a.ID IS NULL THEN 1 END) * 100.0) / 
					NULLIF(COUNT(s.ID), 0)
				, 2) AS TAUX_ASSIDUITÉ
			FROM 
				ETUDIANT e
				INNER JOIN GROUPE g ON g.ID = e.ID_GROUPE
				INNER JOIN ANNEE_FORMATION af ON af.ID = g.ID_ANNEE_FORMATION
				INNER JOIN SEANCE s ON s.ID_GROUPE = g.ID
				LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID 
					AND s.DATE_SEANCE BETWEEN DATE(a.DEBUT_ABSENCE) AND DATE(a.FIN_ABSENCE)
				LEFT JOIN RETARD r ON r.ID_ETUDIANT = e.ID AND r.ID_SEANCE = s.ID
			WHERE 
				af.NOM = ?
			`,
			[promotionName]
		);

		const result = stats[0] || {
			NOMBRE_ABSENCES: 0,
			NOMBRE_RETARDS: 0,
			TAUX_ASSIDUITÉ: 0
		};
		logWithUser(event as RequestEvent, 'info', `Global statistics retrieved successfully for promotion ${promotionName}.`);
		return new Response(
			JSON.stringify({
				totalAbsences: Number(result.NOMBRE_ABSENCES),
				totalLatenesses: Number(result.NOMBRE_RETARDS),
				attendanceRate: Number(result.TAUX_ASSIDUITÉ)
			}),
			{ status: 200 }
		);
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error retrieving global statistics for promotion ${promotionName}: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
