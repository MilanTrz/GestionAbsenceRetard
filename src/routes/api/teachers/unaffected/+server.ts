import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';
import {Logger} from '$lib/server/logger';
export async function GET() {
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
		Logger.info(`Unaffected users retrieved successfully. Total users: ${users.length}.`);
		return new Response(
			JSON.stringify({
				message: 'Utilisateurs non affectés récupérés avec succès',
				users
			})
		);
	} catch (error) {
		Logger.error(`Error retrieving unaffected users: ${error}`);
		console.error('Erreur récupération utilisateurs non affectés:', error);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
