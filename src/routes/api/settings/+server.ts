import pool from '$lib/server/db.js';
import {Logger} from '$lib/server/logger';

export async function PUT({ request }) {
	const { alertDelay, justificationDeadline, delayThreshold } = await request.json();
	try {
		await pool.query(
			`UPDATE PARAMETRES
         SET SEUILALERTE = ?,
             DELAISJUSTIFICATION = ?,
             SEUILDERETARD = ?`,
			[alertDelay, justificationDeadline, delayThreshold]
		);
		Logger.info(`Settings updated successfully with alertDelay: ${alertDelay}, justificationDeadline: ${justificationDeadline}, delayThreshold: ${delayThreshold}.`);
		return new Response(
			JSON.stringify({
				message: 'Update avec succès'
			}),
			{ status: 201 }
		);
	} catch (error) {
		Logger.error(`Error updating settings: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
