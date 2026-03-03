import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db.js';
import type { datachartModel } from '$lib/models/datachartModel';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from '@sveltejs/kit';

export async function POST(event: RequestEvent){
	const { request } = event;
    try{
        const {promotionName,yearStart,yearEnd} = await request.json();
        const [rowsDataChart] = await pool.query<RowDataPacket[]>(
			`
            SELECT 
               
                COUNT(DISTINCT e.ID) as nombre_etudiants,
                
               
                COUNT(DISTINCT CASE 
                    WHEN a.JUSTIFIEE = 1
                    THEN a.ID 
                END) as absences_justifiees,
                
            
                COUNT(DISTINCT CASE 
                    WHEN a.JUSTIFIEE = 0
                    THEN a.ID 
                END) as absences_non_justifiees,
                
              
                COUNT(DISTINCT CASE 
                    WHEN a.JUSTIFIEE IN (1,0) 
                    THEN a.ID 
                END) as total_absences,
                
          
                COUNT(DISTINCT r.ID) as total_retards,
                
             
                CASE 
                    WHEN COUNT(DISTINCT s.ID) * COUNT(DISTINCT e.ID) > 0 THEN
                        ROUND(
                            (
                                (COUNT(DISTINCT s.ID) * COUNT(DISTINCT e.ID) - 
                                 COUNT(DISTINCT CASE 
                                     WHEN a.JUSTIFIEE IN (1,0) 
                                     THEN a.ID 
                                 END)
                                ) 
                                / 
                                (COUNT(DISTINCT s.ID) * COUNT(DISTINCT e.ID))
                            ) * 100, 
                            2
                        )
                    ELSE 0
                END as pourcentage_presence

            FROM ANNEE_FORMATION af
            LEFT JOIN GROUPE g ON g.ID_ANNEE_FORMATION = af.ID
            LEFT JOIN ETUDIANT e ON e.ID_GROUPE = g.ID
            LEFT JOIN SEANCE s ON s.ID_GROUPE = g.ID 
                AND DATE(s.DATE_SEANCE) BETWEEN ? AND ?
            LEFT JOIN ABSENCE a ON a.ID_SEANCE = s.ID AND a.ID_ETUDIANT = e.ID
            LEFT JOIN RETARD r ON r.ID_SEANCE = s.ID AND r.ID_ETUDIANT = e.ID
            
            WHERE af.NOM = ?
            
            GROUP BY af.ID
        `,
			[yearStart, yearEnd, promotionName]
		);
        if (!rowsDataChart || rowsDataChart.length === 0) {
            logWithUser(event, 'warn', `No data found for promotion ${promotionName} between ${yearStart} and ${yearEnd}`);
			return new Response(
				JSON.stringify({
					message: 'Aucune donnée trouvée pour cette formation et cette période'
				}),
				{
					status: 404,
					headers: { 'Content-Type': 'application/json' }
				}
			);
		}
        	type StatsRow = RowDataPacket & datachartModel;

		const statsRow = rowsDataChart[0] as StatsRow;

		const stats: datachartModel = {
			nombre_etudiants: Number(statsRow.nombre_etudiants ?? 0),
			absences_justifiees: Number(statsRow.absences_justifiees ?? 0),
			absences_non_justifiees: Number(statsRow.absences_non_justifiees ?? 0),
			total_absences: Number(statsRow.total_absences ?? 0),
			total_retards: Number(statsRow.total_retards ?? 0),
			pourcentage_presence: Number(statsRow.pourcentage_presence ?? 0)
		};
        logWithUser(event, 'info', `Data chart stats retrieved successfully for promotion ${promotionName} between ${yearStart} and ${yearEnd}: ${JSON.stringify(stats)}`);
        return new Response(
			JSON.stringify({
				message: 'Récupération avec succès',
				stats
			}),
			{ headers: { 'Content-Type': 'application/json' } }
		);

    }catch (error) {
        logWithUser(event, 'error', `Error retrieving data chart stats  ${error}`);
            return new Response(JSON.stringify({ message: 'Erreur serveur. ' + error }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            });
        }
}