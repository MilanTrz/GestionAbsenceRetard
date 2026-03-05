import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
<<<<<<< HEAD
/**
 * Fetches global statistics for a specific promotion, including the total number of students, total number of alerts, total number of convocations, and attendance rate.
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
		const [rowsTotalStudent] = await pool.query<RowDataPacket[]>(
			`
            SELECT COUNT(e.ID) AS nbStudent 
            FROM ANNEE_FORMATION a 
            JOIN GROUPE g ON a.ID = g.ID_ANNEE_FORMATION 
            JOIN ETUDIANT e ON g.ID = e.ID_GROUPE 
            WHERE a.NOM = ?
            `,
			[promotionName]
		);

		const [rowsTotalAlerte] = await pool.query<RowDataPacket[]>(
			`
            SELECT COUNT(n.ID) AS nbAlerte 
            FROM NOTIFICATION n 
            JOIN ETUDIANT e ON n.ID_ETUDIANT = e.ID 
            JOIN GROUPE g ON e.ID_GROUPE = g.ID 
            JOIN ANNEE_FORMATION a ON g.ID_ANNEE_FORMATION = a.ID 
            WHERE a.NOM = ? AND n.TYPE = 'ALERTE' AND n.REALISEE = b'1'
            `,
			[promotionName]
		);

		const [rowsTotalConvocation] = await pool.query<RowDataPacket[]>(
			`
            SELECT COUNT(n.ID) AS nbConvocation 
            FROM NOTIFICATION n 
            JOIN ETUDIANT e ON n.ID_ETUDIANT = e.ID 
            JOIN GROUPE g ON e.ID_GROUPE = g.ID 
            JOIN ANNEE_FORMATION a ON g.ID_ANNEE_FORMATION = a.ID 
            WHERE a.NOM = ? AND n.TYPE = 'CONVOCATION'
            `,
			[promotionName]
		);

		const [rowsGroups] = await pool.query<RowDataPacket[]>(
			`
			SELECT 
				g.ID AS idGroupe,
				COUNT(DISTINCT e.ID) AS nbStudents
			FROM GROUPE g
			JOIN ANNEE_FORMATION af ON g.ID_ANNEE_FORMATION = af.ID
			LEFT JOIN ETUDIANT e ON e.ID_GROUPE = g.ID
			WHERE af.NOM = ?
			GROUP BY g.ID
			`,
			[promotionName]
		);

		const [rowsAbsences] = await pool.query<RowDataPacket[]>(
			`
			SELECT COUNT(DISTINCT a.ID) AS nbAbsences
			FROM ABSENCE a
			JOIN ETUDIANT e ON a.ID_ETUDIANT = e.ID
			JOIN GROUPE g ON e.ID_GROUPE = g.ID
			JOIN ANNEE_FORMATION af ON g.ID_ANNEE_FORMATION = af.ID
			WHERE af.NOM = ?
			`,
			[promotionName]
		);

		const totalStudents = rowsTotalStudent[0]?.nbStudent || 0;
		const totalAlertes = rowsTotalAlerte[0]?.nbAlerte || 0;
		const totalConvocations = rowsTotalConvocation[0]?.nbConvocation || 0;
		const totalAbsences = rowsAbsences[0]?.nbAbsences || 0;
		const sessionsPerStudent = 20;
		const expectedSessions = rowsGroups.reduce(
			(sum, row) => sum + (row.nbStudents || 0) * sessionsPerStudent,
			0
		);
		const attendanceRate = expectedSessions
			? Number((((expectedSessions - totalAbsences) * 100) / expectedSessions).toFixed(2))
			: 0;
			logWithUser(event as RequestEvent, 'info', `Overview data retrieved successfully for promotion ${promotionName}. Total students: ${totalStudents}, Total alertes: ${totalAlertes}, Total convocations: ${totalConvocations}, Attendance rate: ${attendanceRate}%.`);
		return new Response(
			JSON.stringify({
				totalStudents,
				totalAlertes,
				totalConvocations,
				attendanceRate
			}),
			{ status: 200 }
		);
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error retrieving overview data for promotion ${promotionName}: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
