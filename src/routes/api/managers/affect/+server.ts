import pool from '$lib/server/db';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from './$types';
export async function POST({ request, ...event }: RequestEvent) {
	const { teacherId } = await request.json();
	try {
		await pool.query('INSERT INTO RESPONSABLE_ANNEE (ID_UTILISATEUR) VALUES (?)', [teacherId]);
		logWithUser(event as RequestEvent, 'info', `Teacher with ID ${teacherId} assigned as responsible successfully.`);
		return new Response(
			JSON.stringify({
				message: 'Enseignant affecter en tant que responsable avec succès'
			}),
			{ status: 201 }
		);
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error assigning teacher as responsible: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
