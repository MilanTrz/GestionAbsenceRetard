import pool from '$lib/server/db.js';
import {Logger} from '$lib/server/logger';
export async function POST({ request }) {
	const { userId, userIdGroup, isApprenticeShip } = await request.json();
	try {
		await pool.query(
			'INSERT INTO ETUDIANT (ID_UTILISATEUR,ID_GROUPE,EN_ALTERNANCE) VALUES (?,?,?)',
			[userId, userIdGroup, isApprenticeShip]
		);
		Logger.info(`Student with userId ${userId} affected to group ${userIdGroup} successfully. Apprenticeship status: ${isApprenticeShip}.`);
		return new Response(
			JSON.stringify({
				message: 'Etudiant affecter avec succès'
			}),
			{ status: 201 }
		);
	} catch (error) {
		Logger.error(`Error affecting student with userId ${userId} to group ${userIdGroup}: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
