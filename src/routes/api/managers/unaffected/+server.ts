import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from '@sveltejs/kit';

export async function GET(event: RequestEvent) {
	try {
		const [rows] = await pool.query<RowDataPacket[]>(
			`SELECT DISTINCT u.ID, u.PRENOM, u.NOM 
			FROM UTILISATEUR u 
			INNER JOIN ENSEIGNANT e ON e.ID_UTILISATEUR = u.ID
			WHERE u.ID NOT IN (
				SELECT ra.ID_UTILISATEUR FROM RESPONSABLE_ANNEE ra
				INNER JOIN ANNEE_FORMATION af ON af.ID_RESPONSABLE_ANNEE = ra.ID
			)
			ORDER BY u.NOM, u.PRENOM`
		);

		const managers = rows.map((row) => ({
			id: row.ID,
			name: row.PRENOM,
			lastName: row.NOM,
			label: `${row.PRENOM} ${row.NOM} (${row.ID})`
		}));
		logWithUser(event, 'info', `Unaffected managers retrieved successfully. Total managers: ${managers.length}.`);
		return new Response(
			JSON.stringify({
				message: 'Enseignants non responsables récupérés avec succès',
				managers
			})
		);
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error retrieving unaffected managers: ${error}`);
		console.error('Erreur récupération enseignants non responsables:', error);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
