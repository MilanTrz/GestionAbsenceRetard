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
			COUNT(a.ID) AS NOMBRE_ABSENCES,
			ROUND(
				100 - ((COUNT(a.ID) * 100.0) / 
				NULLIF(COUNT(DISTINCT e.ID) * COUNT(DISTINCT s.ID), 0))
			, 2) AS TAUX_ABSENTEISME_POURCENT
		FROM 
			GROUPE g
			INNER JOIN ETUDIANT e ON e.ID_GROUPE = g.ID
			INNER JOIN SEANCE s ON s.ID_GROUPE = g.ID
			LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID AND a.ID_SEANCE = s.ID
			INNER JOIN ANNEE_FORMATION af ON af.ID = g.ID_ANNEE_FORMATION
		WHERE 
			af.NOM = ? 
		GROUP BY 
			g.ID, g.NOM, af.ID
		HAVING 
    		COUNT(DISTINCT s.ID) > 0
		ORDER BY 
			TAUX_ABSENTEISME_POURCENT DESC;
			`,
			[promotionName]
		);
		const attendanceGroup: attendanceGroupRow[] = rows.map((r) => ({
			groupName: r.NOM_GROUPE,
			attendanceRate: r.TAUX_ABSENTEISME_POURCENT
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
