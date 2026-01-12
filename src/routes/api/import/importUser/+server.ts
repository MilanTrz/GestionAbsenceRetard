import type { User } from '$lib/models/User.ts';
import pool from '$lib/server/db';
import Papa from 'papaparse';
export async function POST({ request }) {
	try {
		const { file } = await request.json();

		if (!file) {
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
			await pool.query(
				`INSERT INTO UTILISATEUR 
					(ID, EMAIL_UNIVERSITAIRE, MOT_DE_PASSE, NOM, PRENOM, ROLES, TELEPHONE) 
					VALUES (?, ?, ?, ?, ?, ?, ?)`,
				[
					user.id,
					user.univEmail || null,
					user.password || null,
					user.lastName || null,
					user.name || null,
					user.role || null,
					user.phone || null
				]
			);
			insertedCount = insertedCount + 1;
		}
		return new Response(JSON.stringify({ message: 'Insertion avec succès' }), {
			status: 200
		});
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
