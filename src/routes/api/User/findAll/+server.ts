import type { RowDataPacket } from 'mysql2';
import type { User } from '$lib/models/User';
import pool from '$lib/server/db';

export async function GET(){
	try{
		 const [rows] = await pool.query<RowDataPacket[] & User[]>('SELECT * FROM UTILISATEUR LIMIT 3' 
    );
        if (rows.length == 0) {
            return new Response(JSON.stringify({ message: 'Table Vide' }), {
                status: 400
            });
        }
        const userTab: User[] = rows.map((u) => ({
			id: u.ID,
			name: u.PRENOM,
			lastName: u.NOM,
			password: u.MOT_DE_PASSE,
			phone: u.TELEPHONE,
			univEmail: u.EMAIL,
			role: u.ROLE
		}));
        return new Response(
            JSON.stringify({
                message: 'Utilisateur récupérer avec succès',
                userTab
            })
        )
	}catch (error) {
        return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
            status: 500
        });
    }
}