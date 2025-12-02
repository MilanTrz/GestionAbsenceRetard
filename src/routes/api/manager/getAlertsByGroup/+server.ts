import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import type { alertsGroupRow } from '$lib/models/alertsGroupRow';
export async function POST({request}: RequestEvent){
    const {promotionName} = await request.json();
    try{
        const [rowsAlertsByGroup] = await pool.query<RowDataPacket[]>(
            `
            SELECT u.NOM as lastNameStudent, u.PRENOM as nameStudent , g.NOM as groupName, n.MOTIF as motif, n.TYPE as typeAlert FROM NOTIFICATION n
            JOIN ETUDIANT e on n.ID_ETUDIANT = e.ID
            JOIN UTILISATEUR u on e.ID_UTILISATEUR = u.ID
            JOIN GROUPE g on e.ID_GROUPE = g.ID
            JOIN ANNEE_FORMATION a on g.ID_ANNEE_FORMATION = a.ID
            WHERE a.NOM = ?
            ORDER BY g.NOM
            `,
            [promotionName]
        )
        const alertsGroup: alertsGroupRow[] = rowsAlertsByGroup.map((r) => ({
                name: r.nameStudent,
                lastName: r.lastNameStudent,
                groupName: r.groupName,
                motif: r.motif,
                typeAlert: r.typeAlert
                }))
            
        return new Response (JSON.stringify({alertsGroup}), {status: 200});
    }catch (error) {
        return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
            status: 500
        });
    }

}