import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from '@sveltejs/kit';

export async function GET(event: RequestEvent) {
	try {
		const [rows] = await pool.query<RowDataPacket[]>(
			`SELECT u.ID, u.PRENOM, u.NOM 
			FROM UTILISATEUR u 
			WHERE u.ID NOT IN (SELECT ID_UTILISATEUR FROM ENSEIGNANT)
			AND u.ROLES NOT IN ('ETUDIANT', 'SECRETAIRE', 'ADMINISTRATEUR')
			ORDER BY u.NOM, u.PRENOM`
		);

		const users = rows.map((row) => ({
			id: row.ID,
			name: row.PRENOM,
			lastName: row.NOM,
			label: `${row.PRENOM} ${row.NOM} (${row.ID})`
		}));
		logWithUser(
			event,
			'info',
			`Unaffected users retrieved successfully. Total users: ${users.length}.`
		);
		return new Response(
			JSON.stringify({
				message: 'Utilisateurs non affectés récupérés avec succès',
				users
			})
		);
	} catch (error) {
		logWithUser(event, 'error', `Error retrieving unaffected users: ${error}`);
		console.error('Erreur récupération utilisateurs non affectés:', error);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
