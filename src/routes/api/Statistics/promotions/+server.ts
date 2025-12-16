import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';

export async function GET() {
	try {
		const [rowsStatsPromotion] = await pool.query<RowDataPacket[]>(
			`
            SELECT 
            `
		);
	} catch (error) {
		const msg = error instanceof Error ? error.message : String(error);
		return new Response(JSON.stringify({ message: 'Erreur serveur. ' + msg }), {
			status: 500,
			headers: { 'Content-Type': 'application/json' }
		});
	}
}
