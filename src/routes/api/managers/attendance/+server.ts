import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import type { attendanceGroupRow } from '$lib/models/attendanceGroupRow';
<<<<<<< HEAD
/**
 * Fetches attendance rates for groups in a specific promotion, calculating the attendance rate based on the total presences and absences for each group.
 * @param {RequestEvent} event - The incoming request event containing the promotion name in the JSON body.
 * @return {Response} A response containing the list of attendance rates for groups in the specified promotion, or an error message if the operation fails.
 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
 */
export async function POST({ request }: RequestEvent) {
=======
import { logWithUser } from '$lib/server/logger';
export async function POST({ request, ...event }: RequestEvent) {
>>>>>>> feature/logger
	const { promotionName } = await request.json();
	try {
		const [groups] = await pool.query<RowDataPacket[]>(
			`
			SELECT 
				g.ID AS ID_GROUPE,
				g.NOM AS NOM_GROUPE
			FROM GROUPE g
			INNER JOIN ANNEE_FORMATION af ON af.ID = g.ID_ANNEE_FORMATION
			WHERE af.NOM = ?
			`,
			[promotionName]
		);

		const attendanceGroup: attendanceGroupRow[] = [];

		for (const group of groups) {
			const [attendanceData] = await pool.query<RowDataPacket[]>(
				`
		SELECT 
			COUNT(DISTINCT CONCAT(e.ID, '-', s.ID)) AS TOTAL_PRESENCES,
			COUNT(DISTINCT CASE WHEN a.ID IS NOT NULL THEN CONCAT(e.ID, '-', s.ID) END) AS TOTAL_ABSENCES
	FROM 
		ETUDIANT e
		INNER JOIN SEANCE s ON s.ID_GROUPE = e.ID_GROUPE
		LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID 
			AND s.DATE_SEANCE BETWEEN DATE(a.DEBUT_ABSENCE) AND DATE(a.FIN_ABSENCE)
	WHERE 
		e.ID_GROUPE = ?
	`,
				[group.ID_GROUPE]
			);
			const totalPresences = attendanceData[0]?.TOTAL_PRESENCES || 0;
			const totalAbsences = attendanceData[0]?.TOTAL_ABSENCES || 0;

			const tauxAssiduité =
				totalPresences > 0
					? Number((((totalPresences - totalAbsences) * 100) / totalPresences).toFixed(2))
					: 0;

			attendanceGroup.push({
				groupName: group.NOM_GROUPE,
				attendanceRate: tauxAssiduité
			});
		}
		attendanceGroup.sort((a, b) => b.attendanceRate - a.attendanceRate);
		logWithUser(event as RequestEvent, 'info', `Attendance data retrieved successfully for promotion ${promotionName} with ${attendanceGroup.length} groups.`);
		return new Response(JSON.stringify({ attendanceGroup }), {
			status: 200
		});
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error retrieving attendance data for promotion ${promotionName}: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
