import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import type { ResponsiblePromotionRow } from '$lib/models/responsiblePromotionRow';
import { logWithUser } from '$lib/server/logger';

export async function POST({ request, ...event }: RequestEvent) {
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
