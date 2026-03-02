import pool from '$lib/server/db';
import {Logger} from '$lib/server/logger';
export async function POST({ request }) {
	const { teacherId } = await request.json();
	try {
		await pool.query('INSERT INTO RESPONSABLE_ANNEE (ID_UTILISATEUR) VALUES (?)', [teacherId]);
		Logger.info(`Teacher with ID ${teacherId} assigned as responsible successfully.`);
		return new Response(
			JSON.stringify({
				message: 'Enseignant affecter en tant que responsable avec succès'
			}),
			{ status: 201 }
		);
	} catch (error) {
		Logger.error(`Error assigning teacher as responsible: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
