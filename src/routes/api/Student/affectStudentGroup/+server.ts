import pool from "$lib/server/db.js";

export async function POST({ request }) {
    const { userId, userIdGroup,isApprenticeShip } = await request.json();
    try{
        await pool.query(
            'INSERT INTO ETUDIANT (ID_UTILISATEUR,ID_GROUPE,EN_ALTERNANCE) VALUES (?,?,?)',
            {userId,userIdGroup,isApprenticeShip}
        )
          return new Response(
            JSON.stringify({
                message: 'Etudiant affecter avec succès',
            }),
            { status: 201 }
        );
    }catch (error) {
        return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
            status: 500
        });
    }
}