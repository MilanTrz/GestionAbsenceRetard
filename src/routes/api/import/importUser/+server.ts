import type { User } from '$lib/models/User.ts';
import pool from '$lib/server/db';
import Papa from 'papaparse';
import bcrypt from 'bcryptjs';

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
			const hashedPassword = user.password ? await bcrypt.hash(user.password, 10) : null;
			await pool.query(
				`INSERT INTO UTILISATEUR 
					(ID, EMAIL_UNIVERSITAIRE, MOT_DE_PASSE, NOM, PRENOM, ROLES, TELEPHONE) 
					VALUES (?, ?, ?, ?, ?, ?, ?)`,
				[
					user.id,
					user.univEmail || null,
					hashedPassword,
					user.lastName || null,
					user.name || null,
					user.role || null,
					user.phone || null
				]
			);
			if (user.role === 'ETUDIANT') {
				const groupeResult = await pool.query('SELECT ID FROM GROUPE WHERE NOM = ?', [user.groupe]);
				const groupeRows = Array.isArray(groupeResult)
					? groupeResult
					: (groupeResult as { rows: Array<{ ID: number }> }).rows || [];
				const groupeId = (groupeRows[0] as { ID: number } | undefined)?.ID;
				if (groupeId) {
					await pool.query(`INSERT INTO ETUDIANT (ID_UTILISATEUR, ID_GROUPE) VALUES (?, ?)`, [
						user.id,
						groupeId
					]);
				}
			} else if (user.role === 'ENSEIGNANT') {
				// Insérer dans la table ENSEIGNANT avec le domaine
				await pool.query(
					`INSERT INTO ENSEIGNANT (ID_UTILISATEUR, DOMAINE) VALUES (?, ?)`,
					[user.id, user.domaine || 'Non spécifié']
				);
			} else if (user.role === 'RESPONSABLE') {
				// Insérer dans la table RESPONSABLE_ANNEE
				await pool.query(
					`INSERT INTO RESPONSABLE_ANNEE (ID_UTILISATEUR) VALUES (?)`,
					[user.id]
				);
			}
			insertedCount = insertedCount + 1;
		}
		return new Response(
			JSON.stringify({ message: `${insertedCount} utilisateurs insérés avec succès` }),
			{
				status: 200
			}
		);
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : String(error);
		return new Response(JSON.stringify({ message: 'Erreur serveur: ' + errorMessage }), {
			status: 500
		});
	}
}
