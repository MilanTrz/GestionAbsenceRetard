import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';

export async function GET() {
    try {
        const [rowsRetard] = await pool.query<RowDataPacket[]>(
            "SELECT count(ID) AS NBRETARD FROM RETARD"
        );
       
        const totalRetard = rowsRetard[0].NBRETARD ?? 0;

        return new Response(
            JSON.stringify({
                message: 'Nombre de retard recupérer avec succès',
                totalRetard
            })
        );
    } catch (error) {
        return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
            status: 500
        });
    }
}