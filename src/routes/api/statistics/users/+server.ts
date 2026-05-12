import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from '@sveltejs/kit';

export async function GET(event: RequestEvent) {
	try {
		const [rowsStudent] = await pool.query<RowDataPacket[]>(
			"SELECT count(ID) AS NBETUDIANT FROM UTILISATEUR WHERE ROLES = 'ETUDIANT'"
		);
		const [rowsTeacher] = await pool.query<RowDataPacket[]>(
			"SELECT count(ID) AS NBENSEIGNANT FROM UTILISATEUR WHERE ROLES = 'ENSEIGNANT'"
		);
		const [rowsManager] = await pool.query<RowDataPacket[]>(
			"SELECT count(ID) AS NBRESPONSABLE FROM UTILISATEUR WHERE ROLES = 'RESPONSABLE'"
		);
		const totalStudent = rowsStudent[0].NBETUDIANT ?? 0;
		const totalTeacher = rowsTeacher[0].NBENSEIGNANT ?? 0;
		const totalManager = rowsManager[0].NBRESPONSABLE ?? 0;
		logWithUser(
			event,
			'info',
			`User statistics retrieved successfully. Total students: ${totalStudent}, Total teachers: ${totalTeacher}, Total managers: ${totalManager}.`
		);
		return new Response(
			JSON.stringify({
				message: 'Utilisateur récupérer avec succès',
				totalStudent,
				totalTeacher,
				totalManager
			})
		);
	} catch (error) {
		logWithUser(event, 'error', `Error fetching user statistics: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
