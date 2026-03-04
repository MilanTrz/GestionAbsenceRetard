import pool from '$lib/server/db.js';

/**
 * Affect a teacher as responsible for the year.
 * @param {Request} request - The incoming request containing the teacher's ID in the JSON body.
 * @returns {Response} A response indicating the success or failure of the operation.
 */
export async function POST({ request }) {
	const { teacherId } = await request.json();
	try {
		await pool.query('INSERT INTO RESPONSABLE_ANNEE (ID_UTILISATEUR) VALUES (?)', [teacherId]);
		return new Response(
			JSON.stringify({
				message: 'Enseignant affecter en tant que responsable avec succès'
			}),
			{ status: 201 }
		);
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
