import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import type { ResponsiblePromotionRow } from '$lib/models/responsiblePromotionRow';
<<<<<<< HEAD
/**
 * Fetches the list of promotions for which a specific manager is responsible, based on their user ID.
 * @param {RequestEvent} event - The incoming request event containing the manager's user ID in the JSON body.
 * @return {Response} A response containing the list of promotions for which the manager is responsible, or an error message if the operation fails.
 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
 */
export async function POST({ request }: RequestEvent) {
=======
import { logWithUser } from '$lib/server/logger';

export async function POST({ request, ...event }: RequestEvent) {
>>>>>>> feature/logger
	const { managerId } = await request.json();
	try {
		const [rowsgetResponsilbeId] = await pool.query<RowDataPacket[]>(
			'SELECT ID from RESPONSABLE_ANNEE WHERE ID_UTILISATEUR = ?',
			[managerId]
		);
		const responsibleId = rowsgetResponsilbeId[0].ID;
		const [rows] = await pool.query<RowDataPacket[]>(
			'SELECT ID_FORMATION, NOM  FROM ANNEE_FORMATION WHERE ID_RESPONSABLE_ANNEE = ?',
			[responsibleId]
		);
		const promotionsResponsable: ResponsiblePromotionRow[] = rows.map((r) => ({
			idFormation: r.ID_FORMATION,
			nom: r.NOM
		}));
		logWithUser(event as RequestEvent, 'info', `Promotions for manager ID ${managerId} retrieved successfully. Total promotions: ${promotionsResponsable.length}.`);
		return new Response(JSON.stringify({ promotionsResponsable }), { status: 200 });
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error retrieving promotions for manager ID ${managerId}: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
