import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';

export async function GET() {
    try {
        const [rowsAbsence] = await pool.query<RowDataPacket[]>(
            "SELECT count(ID) AS NBABSENCE FROM ABSCENCE"
        );
       
        const totalAbsence = rowsAbsence[0].NBABSENCE ?? 0;

        return new Response(
            JSON.stringify({
                message: 'Utilisateur récupérer avec succès',
                totalAbsence
            })
        );
    } catch (error) {
        return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
            status: 500
        });
    }
}