import pool from '$lib/server/db';
import {Logger} from '$lib/server/logger';
export async function POST({ request }) {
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
		Logger.info(`Teacher with userId ${teacherId} affected successfully to domain ${domain}.`);
		return new Response(
			JSON.stringify({
				message: 'Enseignant affecté avec succès'
			})
		);
	} catch (error) {
		Logger.error(`Error affecting teacher with userId ${teacherId} to domain ${domain}: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
