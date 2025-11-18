import bcrypt from 'bcrypt';
import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { User } from '$lib/models/User';
import type { RequestEvent } from '@sveltejs/kit';



export async function POST({ request }: RequestEvent) {
    const { data }  = await request.json() ;
    const user : User = data;
    try {
        const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM UTILISATEUR WHERE EMAIL_UNIVERSITAIRE = ?', [
            user.univEmail
        ]);
        if (rows.length > 0) {
            return new Response(JSON.stringify({ message: 'Cet email est déjà utilisé.' }), {
                status: 400
            });
        }

        const hashedPassword = await bcrypt.hash(user.password, 10);

        await pool.query(
            'INSERT INTO UTILISATEUR (ID,PRENOM, NOM, MOT_DE_PASSE,TELEPHONE,EMAIL_UNIVERSITAIRE,ROLES) VALUES (?, ?, ?, ?, ?,?,?)',
            [user.id,user.name, user.lastName,hashedPassword,user.phone,user.univEmail,user.role]
        );

        return new Response(
            JSON.stringify({
                message: 'Utilisateur créé avec succès. Redirection...',
            }),
            { status: 201 }
        );


    } catch (error) {
        return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
            status: 500
        });
    }
}
