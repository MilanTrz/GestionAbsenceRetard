import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';
import type { Teacher } from '$lib/models/Teacher';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from '@sveltejs/kit';

export async function GET(event: RequestEvent) {
	try {
		const [rowsTeacher] = await pool.query<RowDataPacket[]>(
			`SELECT u.ID, u.PRENOM, u.NOM, e.DOMAINE, u.ROLES
			FROM UTILISATEUR u 
			LEFT JOIN ENSEIGNANT e ON e.ID_UTILISATEUR = u.ID 
			WHERE u.ROLES LIKE '%ENSEIGNANT%' OR u.ROLES LIKE '%RESPONSABLE%'
			GROUP BY u.ID`
		);
		if (rowsTeacher.length == 0) {
			logWithUser(event, 'info', 'No teachers found in the database.');
			return new Response(JSON.stringify({ message: 'Table Vide' }), {
				status: 400
			});
		}

		const teachers: Teacher[] = rowsTeacher.map((row) => ({
			id_teacher: row.ID,
			name: row.PRENOM,
			last_name: row.NOM,
			domain: row.DOMAINE || 'Non spécifié',
			responsable_annee: row.ROLES || 'Enseignant'
		}));
		logWithUser(
			event,
			'info',
			`Teacher statistics retrieved successfully. Total teachers: ${teachers.length}.`
		);
		return new Response(
			JSON.stringify({
				message: 'Enseignant récupérer avec succès',
				teachers
			})
		);
	} catch (error) {
		logWithUser(event, 'error', `Error fetching teacher statistics: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
