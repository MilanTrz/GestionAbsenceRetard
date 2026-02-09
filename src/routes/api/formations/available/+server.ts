import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';

export async function GET() {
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

		return new Response(
			JSON.stringify({
				message: 'Formations récupérées avec succès',
				formations
			})
		);
	} catch (error) {
		console.error('Erreur récupération formations:', error);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
