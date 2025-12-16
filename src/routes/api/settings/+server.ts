import pool from '$lib/server/db.js';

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
		return new Response(
			JSON.stringify({
				message: 'Update avec succès'
			}),
			{ status: 201 }
		);
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
