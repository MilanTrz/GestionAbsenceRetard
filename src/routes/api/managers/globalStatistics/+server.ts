import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import { logWithUser } from '$lib/server/logger';

export async function POST({ request, ...event }: RequestEvent) {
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
