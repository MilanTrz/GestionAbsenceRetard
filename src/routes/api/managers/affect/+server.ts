<<<<<<< HEAD
import pool from '$lib/server/db.js';

/**
 * Affect a teacher as responsible for the year.
 * @param {Request} request - The incoming request containing the teacher's ID in the JSON body.
 * @returns {Response} A response indicating the success or failure of the operation.
 */
export async function POST({ request }) {
=======
import pool from '$lib/server/db';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from './$types';
export async function POST({ request, ...event }: RequestEvent) {
>>>>>>> feature/logger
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
