import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import type { attendanceGroupRow } from '$lib/models/attendanceGroupRow';
export async function POST({ request }: RequestEvent) {
	const { promotionName } = await request.json();
	try {
		const [rows] = await pool.query<RowDataPacket[]>(
			`
			SELECT 
				g.ID AS ID_GROUPE,
				g.NOM AS NOM_GROUPE,
				af.ID AS ID_ANNEE_FORMATION,
				COUNT(DISTINCT e.ID) AS NOMBRE_ETUDIANTS,
				COUNT(DISTINCT s.ID) AS NOMBRE_SEANCES,
				COUNT(DISTINCT CASE WHEN a.ID IS NOT NULL THEN CONCAT(e.ID, '-', s.ID) END) AS NOMBRE_ABSENCES,
				ROUND(
					(COUNT(DISTINCT CONCAT(e.ID, '-', s.ID)) - COUNT(DISTINCT CASE WHEN a.ID IS NOT NULL THEN CONCAT(e.ID, '-', s.ID) END)) * 100.0 / 
					NULLIF(COUNT(DISTINCT CONCAT(e.ID, '-', s.ID)), 0)
				, 2) AS TAUX_ASSIDUITÉ_POURCENT
			FROM 
				GROUPE g
				INNER JOIN ETUDIANT e ON e.ID_GROUPE = g.ID
				INNER JOIN ANNEE_FORMATION af ON af.ID = g.ID_ANNEE_FORMATION
				INNER JOIN SEANCE s ON s.ID_GROUPE = g.ID
				LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID 
					AND s.DATE_SEANCE BETWEEN DATE(a.DEBUT_ABSENCE) AND DATE(a.FIN_ABSENCE)
			WHERE 
				af.NOM = ? 
			GROUP BY 
				g.ID, g.NOM, af.ID
			HAVING 
				COUNT(DISTINCT s.ID) > 0
			ORDER BY 
				TAUX_ASSIDUITÉ_POURCENT DESC
			`,
			[promotionName]
		);
		const attendanceGroup: attendanceGroupRow[] = rows.map((r) => ({
			groupName: r.NOM_GROUPE,
			attendanceRate: r.TAUX_ASSIDUITÉ_POURCENT
		}));
		return new Response(JSON.stringify({ attendanceGroup }), {
			status: 200
		});
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
