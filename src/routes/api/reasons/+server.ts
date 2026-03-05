import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';
import type { RequestEvent } from '@sveltejs/kit';
<<<<<<< HEAD
/**
 * Handles GET, POST, and DELETE requests for managing reasons (motifs) in the PARAMETRES table.
 * GET: Fetches the list of unique reasons from the PARAMETRES table and returns them in the response.
 * POST: Adds a new reason to the existing list of reasons in the PARAMETRES table, ensuring no duplicates.
 * DELETE: Removes a specified reason from the existing list of reasons in the PARAMETRES table.
 * @param {RequestEvent} event - The incoming request event containing the necessary data for POST and DELETE operations in the JSON body.
 * @return {Response} A response indicating the success or failure of the operation, along with an appropriate message or data.
 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
 */
export async function GET() {
=======
import { logWithUser } from '$lib/server/logger';


export async function GET(event: RequestEvent) {
>>>>>>> feature/logger
    try{
        const [rows] = await pool.query<RowDataPacket[]>(
            `
            SELECT TYPEMOTIF
            FROM PARAMETRES
            `
        );
        
        const reasons: string[] = [];
        for (const row of rows) {
            if (row.TYPEMOTIF) {
                const motifs = row.TYPEMOTIF.split(',').map((m: string) => m.trim());
                reasons.push(...motifs);
            }
        }
        
        const uniqueReasons = [...new Set(reasons)];
        logWithUser(event, 'info', `Motifs retrieved successfully. Total unique motifs: ${uniqueReasons.length}.`);
        return new Response(
            JSON.stringify({
             reasons: uniqueReasons
            }),
            {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            }
        );
    } catch (error) {
        logWithUser(event, 'error', `Error retrieving motifs: ${error}`);
        const msg = error instanceof Error ? error.message : String(error);
        return new Response(JSON.stringify({ message: 'Erreur serveur. ' + msg }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

export async function POST(event: RequestEvent) {
    try {
        const { reason } = await event.request.json();
        
        if (!reason || typeof reason !== 'string') {
            return new Response(JSON.stringify({ message: 'Motif requis' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const [rows] = await pool.query<RowDataPacket[]>(
            'SELECT TYPEMOTIF FROM PARAMETRES LIMIT 1'
        );
        
        let currentReasons: string[] = [];
        if (rows[0]?.TYPEMOTIF) {
            currentReasons = rows[0].TYPEMOTIF.split(',').map((m: string) => m.trim());
        }
        
        if (currentReasons.includes(reason)) {
            return new Response(JSON.stringify({ message: 'Ce motif existe déjà' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        
        currentReasons.push(reason);
        const newReasonsString = currentReasons.join(', ');
        
        if (rows.length > 0) {
            await pool.query(
                'UPDATE PARAMETRES SET TYPEMOTIF = ? LIMIT 1',
                [newReasonsString]
            );
        } else {
            await pool.query(
                'INSERT INTO PARAMETRES (TYPEMOTIF) VALUES (?)',
                [newReasonsString]
            );
        }
        logWithUser(event, 'info', `Motif "${reason}" added successfully. Total motifs now: ${currentReasons.length}.`);
        return new Response(JSON.stringify({ message: 'Motif ajouté avec succès' }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        logWithUser(event, 'error', `Error adding motif: ${error}`);
        const msg = error instanceof Error ? error.message : String(error);
        return new Response(JSON.stringify({ message: 'Erreur serveur. ' + msg }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

export async function DELETE({ request }: RequestEvent) {
    try {
        const { reason } = await request.json();
        
        if (!reason || typeof reason !== 'string') {
            return new Response(JSON.stringify({ message: 'Motif requis' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const [rows] = await pool.query<RowDataPacket[]>(
            'SELECT TYPEMOTIF FROM PARAMETRES LIMIT 1'
        );
        
        if (!rows[0]?.TYPEMOTIF) {
            return new Response(JSON.stringify({ message: 'Aucun motif trouvé' }), {
                status: 404,
                headers: { 'Content-Type': 'application/json' }
            });
        }
        
        let currentReasons = rows[0].TYPEMOTIF.split(',').map((m: string) => m.trim());
        
        currentReasons = currentReasons.filter((r: string) => r !== reason);
        const newReasonsString = currentReasons.join(', ');
        
        await pool.query(
            'UPDATE PARAMETRES SET TYPEMOTIF = ? LIMIT 1',
            [newReasonsString]
        );
        
        return new Response(JSON.stringify({ message: 'Motif supprimé avec succès' }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);
        return new Response(JSON.stringify({ message: 'Erreur serveur. ' + msg }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
