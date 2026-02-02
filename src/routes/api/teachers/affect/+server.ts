import pool from "$lib/server/db";

export async function POST({ request }) {
    const { teacherId, domain } = await request.json();
    try {
        await pool.query(`
            Insert
            INTO ENSEIGNANT (ID_UTILISATEUR, DOMAINE)
            VALUES (?, ?)
        `, [teacherId, domain]);
        return new Response(
            JSON.stringify({
                message: 'Enseignant affecté avec succès'
            })
        );
    }catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
