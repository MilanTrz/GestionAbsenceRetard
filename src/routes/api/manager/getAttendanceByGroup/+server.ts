import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
export async function POST({request}: RequestEvent) {
    const {promotionName} = await request.json();
    try{
        const [rows] = await pool.query<RowDataPacket[]>(
            ''
        )
    }catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
