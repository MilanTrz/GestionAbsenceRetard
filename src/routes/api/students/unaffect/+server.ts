import pool from '$lib/server/db';

import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from '@sveltejs/kit';
import type { RowDataPacket } from 'mysql2';

export async function POST(event: RequestEvent) {
    try {
        const [rowsUnaffectStudents] = await pool.query<RowDataPacket[]>(
            `SELECT u.ID, u.PRENOM, u.NOM
            FROM UTILISATEUR u
            JOIN ETUDIANT e ON u.ID = e.ID_UTILISATEUR`
        );

        const tabUnaffect = (rowsUnaffectStudents || []).map((row) => ({
            id: Number(row.ID ?? 0),
            name: String(row.PRENOM ?? ''),
            lastName: String(row.NOM ?? '')
        }));

        logWithUser(event, 'info', `Unaffected students retrieved successfully. Total students: ${tabUnaffect.length}.`);
        return new Response(
            JSON.stringify({
                message: 'Étudiants récupérés avec succès',
                tabUnaffect
            }),
            {
                headers: { 'Content-Type': 'application/json' }
            }
        );
    } catch (error) {
        logWithUser(event, 'error', `Error fetching unaffect students: ${error}`);
        const msg = error instanceof Error ? error.message : String(error);
        return new Response(JSON.stringify({ message: 'Erreur serveur. ' + msg }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
export async function DELETE(request: Request, event: RequestEvent) {
    try {
        const { userId } = await request.json();
        await pool.query('DELETE FROM ETUDIANT WHERE ID_UTILISATEUR = ?', [userId]);
    }catch (error) {
        logWithUser(event, 'error', `Error  unaffect students: ${error}`);
        const msg = error instanceof Error ? error.message : String(error);
        return new Response(JSON.stringify({ message: 'Erreur serveur. ' + msg }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}