import pool from '$lib/server/db.js';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from '@sveltejs/kit';

export async function PUT({ request, ...event }: RequestEvent) {
	const { alertDelay, justificationDeadline, delayThreshold } = await request.json();
	try {
		await pool.query(
			`UPDATE PARAMETRES
         SET SEUILALERTE = ?,
             DELAISJUSTIFICATION = ?,
             SEUILABSENCE = ?`,
			[alertDelay, justificationDeadline, delayThreshold]
		);
		logWithUser(
			event as RequestEvent,
			'info',
			`Settings updated successfully with alertDelay: ${alertDelay}, justificationDeadline: ${justificationDeadline}, delayThreshold: ${delayThreshold}.`
		);
		return new Response(
			JSON.stringify({
				message: 'Update avec succès'
			}),
			{ status: 201 }
		);
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error updating settings: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
