import pool from '$lib/server/db';
import type { RequestEvent } from '@sveltejs/kit';

export async function POST({request}: RequestEvent){
    const {userId, reasonConvocation, createdBy} = await request.json();
    const newUserId = userId.startsWith('p') ? '1' + userId.substring(1) : userId;
    try{
        await pool.query(
            `
            INSERT INTO NOTIFICATION (ID_ETUDIANT, CREER_PAR,DATE_NOTIFICATION, MOTIF,REALISEE,COMPTE_RENDU,TYPE)
            VALUES (?,?,NOW(),?,0,'','CONVOCATION')
            `,
            [newUserId,  createdBy,reasonConvocation]
        );
         return new Response (JSON.stringify({message: "Convocation créer"}), {status: 200});
    }catch (error) {
        return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
            status: 500
        });
    }
}