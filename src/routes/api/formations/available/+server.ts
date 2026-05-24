import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from '@sveltejs/kit';

export async function GET(event: RequestEvent) {
	try {
		const [rows] = await pool.query<RowDataPacket[]>(
			`SELECT f.ID, f.NOM, f.CODE 
			FROM FORMATION f 
			WHERE f.ACTIVE = 1
			ORDER BY f.NOM`
		);

		const formations = rows.map((row) => ({
			id: row.ID,
			name: row.NOM,
			code: row.CODE,
			label: `${row.NOM} (ID: ${row.ID})`
		}));
		logWithUser(
			event,
			'info',
			`Formations retrieved successfully: ${formations.length} formations found.`
		);
		return new Response(
			JSON.stringify({
				message: 'Formations récupérées avec succès',
				formations
			})
		);
	} catch (error) {
		logWithUser(event, 'error', `Error retrieving formations: ${error}`);
		console.error('Erreur récupération formations:', error);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
