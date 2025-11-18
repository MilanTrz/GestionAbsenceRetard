import type { RowDataPacket } from 'mysql2';
import type { User } from '$lib/models/User';
import pool from '$lib/server/db';

export async function GET(){
	try{
		 const [rows] = await pool.query<RowDataPacket[] & User[]>('SELECT * FROM UTILISATEUR' 
    );
        if (rows.length == 0) {
            return new Response(JSON.stringify({ message: 'Table Vide' }), {
                status: 400
            });
        }
        const userTab : User[] = rows as User[];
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