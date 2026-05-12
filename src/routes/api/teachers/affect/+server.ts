import pool from '$lib/server/db';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from '../$types';
export async function POST({ request, ...event }: RequestEvent) {
	const { teacherId, domain } = await request.json();
	try {
		await pool.query(
			`
            Insert
            INTO ENSEIGNANT (ID_UTILISATEUR, DOMAINE)
            VALUES (?, ?)
        `,
			[teacherId, domain]
		);
		logWithUser(
			event as RequestEvent,
			'info',
			`Teacher with userId ${teacherId} affected successfully to domain ${domain}.`
		);
		return new Response(
			JSON.stringify({
				message: 'Enseignant affecté avec succès'
			})
		);
	} catch (error) {
		logWithUser(
			event as RequestEvent,
			'error',
			`Error affecting teacher with userId ${teacherId} to domain ${domain}: ${error}`
		);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
