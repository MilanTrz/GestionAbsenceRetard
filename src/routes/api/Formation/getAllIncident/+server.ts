import type { FormationResult } from '$lib/models/Formation';
import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db.js';

export async function GET(){
    try{
        const [rowsIncident] = await pool.query<RowDataPacket[]>(
            `
            SELECT 
                f.ID,
                f.NOM as name,
                f.CODE,
                f.ACTIVE,
                COUNT(DISTINCT a.ID) as nombre_absences,
                COUNT(DISTINCT r.ID) as nombre_retards,
                (COUNT(DISTINCT a.ID) + COUNT(DISTINCT r.ID)) as incidents
            FROM FORMATION f
            LEFT JOIN ANNEE_FORMATION af ON f.ID = af.ID_FORMATION
            LEFT JOIN GROUPE g ON af.ID = g.ID_ANNEE_FORMATION
            LEFT JOIN ETUDIANT e ON g.ID = e.ID_GROUPE
            LEFT JOIN ABSENCE a ON e.ID = a.ID_ETUDIANT
            LEFT JOIN RETARD r ON e.ID = r.ID_ETUDIANT
            GROUP BY f.ID, f.NOM, f.CODE, f.ACTIVE
            ORDER BY incidents DESC, f.NOM ASC
        `
        );
        type DBRow = RowDataPacket & { name?: string; incidents?: number | string };
        const formations: FormationResult[] = ((rowsIncident || []) as DBRow[]).map((formation) => ({
            name: String(formation.name ?? ''),
            incidents: Number(formation.incidents ?? 0),
            progress: 0
        }));
        return new Response(JSON.stringify({
            message: 'Récupération avec succès',
            formations
        }), { headers: { 'Content-Type': 'application/json' } })
    }catch (error) {
        return new Response(JSON.stringify({ message: 'Erreur serveur. ' + error }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
	}
}