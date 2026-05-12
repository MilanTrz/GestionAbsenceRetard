import type { User } from '$lib/models/User.ts';
import pool from '$lib/server/db';
import Papa from 'papaparse';
import bcrypt from 'bcryptjs';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from './$types';

export async function POST({ request, ...event }: RequestEvent) {
	try {
		const { file } = await request.json();

		if (!file) {
			logWithUser(event as RequestEvent, 'warn', 'No file provided in the request body.');
			return new Response(JSON.stringify({ message: 'Aucun fichier fourni.' }), {
				status: 400
			});
		}
		const base64Data = file.split(',')[1];
		const csvContent = Buffer.from(base64Data, 'base64').toString('utf-8');

		const results = Papa.parse<User>(csvContent, {
			header: true,
			skipEmptyLines: true,
			transformHeader: (header: string) => header.trim()
		});
		logWithUser(
			event as RequestEvent,
			'info',
			`CSV file parsed successfully with ${results.data.length} records.`
		);

		if (results.errors.length > 0) {
			return new Response(
				JSON.stringify({
					message: 'Erreur de parsing CSV.',
					errors: results.errors
				}),
				{
					status: 400
				}
			);
		}
		const users: User[] = results.data;
		let insertedCount = 0;
		for (const user of users) {
			const userId = Number(user.id);
			if (!userId) {
				continue;
			}
			const hashedPassword = user.password ? await bcrypt.hash(user.password, 10) : null;
			await pool.query(
				`INSERT INTO UTILISATEUR 
					(ID, EMAIL_UNIVERSITAIRE, MOT_DE_PASSE, NOM, PRENOM, ROLES, TELEPHONE) 
					VALUES (?, ?, ?, ?, ?, ?, ?)`,
				[
					userId,
					user.univEmail || null,
					hashedPassword,
					user.lastName || null,
					user.name || null,
					user.role || null,
					user.phone || null
				]
			);
			if (user.role.toLowerCase() === 'etudiant') {
				const groupeId = Number(user.groupe);
				if (groupeId) {
					await pool.query(`INSERT INTO ETUDIANT (ID_UTILISATEUR, ID_GROUPE) VALUES (?, ?)`, [
						userId,
						groupeId
					]);
				}
			} else if (user.role.toLowerCase() === 'enseignant') {
				await pool.query(`INSERT INTO ENSEIGNANT (ID_UTILISATEUR, DOMAINE) VALUES (?, ?)`, [
					userId,
					user.domaine || 'Non spécifié'
				]);
			} else if (user.role.toLowerCase() === 'responsable') {
				await pool.query(`INSERT INTO RESPONSABLE_ANNEE (ID_UTILISATEUR) VALUES (?)`, [userId]);
			} else if (user.role.toLowerCase() === 'secretaire') {
				await pool.query(`INSERT INTO SECRETAIRE (ID_UTILISATEUR) VALUES (?)`, [userId]);
			}
			insertedCount = insertedCount + 1;
		}
		logWithUser(
			event as RequestEvent,
			'info',
			`Inserted ${insertedCount} users into the database successfully.`
		);
		return new Response(
			JSON.stringify({ message: `${insertedCount} utilisateurs insérés avec succès` }),
			{
				status: 200
			}
		);
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : String(error);
		logWithUser(event as RequestEvent, 'error', `Error processing CSV import: ${errorMessage}`);
		console.error('Erreur import utilisateurs:', error);
		return new Response(JSON.stringify({ message: 'Erreur serveur: ' + errorMessage }), {
			status: 500
		});
	}
}
