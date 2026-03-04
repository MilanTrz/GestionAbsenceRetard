import pool from '$lib/server/db.js';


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
