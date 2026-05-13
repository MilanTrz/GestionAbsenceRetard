import pool from '$lib/server/db.js';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from '../$types';
export async function POST({ request, ...event }: RequestEvent) {
	const { userId, userIdGroup, isApprenticeShip } = await request.json();
	try {
		await pool.query(
			'INSERT INTO ETUDIANT (ID_UTILISATEUR,ID_GROUPE,EN_ALTERNANCE) VALUES (?,?,?)',
			[userId, userIdGroup, isApprenticeShip]
		);
		logWithUser(
			event as RequestEvent,
			'info',
			`Student with userId ${userId} affected to group ${userIdGroup} successfully. Apprenticeship status: ${isApprenticeShip}.`
		);
		return new Response(
			JSON.stringify({
				message: 'Etudiant affecter avec succès'
			}),
			{ status: 201 }
		);
	} catch (error) {
		logWithUser(
			event as RequestEvent,
			'error',
			`Error affecting student with userId ${userId} to group ${userIdGroup}: ${error}`
		);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
