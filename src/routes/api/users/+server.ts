import type { RowDataPacket } from 'mysql2';
import type { User, UserPublic, UserRow } from '$lib/models/User';
import bcrypt from 'bcryptjs';
import pool from '$lib/server/db';
import type { RequestEvent } from '@sveltejs/kit';
import { sendMail } from '$lib/utils/send-mail';
import { logWithUser } from '$lib/server/logger';

function mapUserRow(row: UserRow): UserPublic {
	const baseUser: UserPublic = {
		id: row.ID,
		name: row.PRENOM,
		lastName: row.NOM,
		phone: row.TELEPHONE,
		univEmail: row.EMAIL_UNIVERSITAIRE,
		role: row.ROLES
	};

	return baseUser;
}

export async function GET({ request, ...event }: RequestEvent) {
	try {
		const action = request.headers.get('X-Action');
		const isStudentsAction = action === 'getAllStudents' || action === 'getAllStudentsPrivate';
		const isPrivateAction = action === 'getAllPrivate' || action === 'getAllStudentsPrivate';

		const selectedColumns = 'u.ID, u.PRENOM, u.NOM, u.TELEPHONE, u.EMAIL_UNIVERSITAIRE, u.ROLES';
		const whereClause = isStudentsAction ? " WHERE u.ROLES = 'ETUDIANT'" : '';

		const [rows] = await pool.query<Array<RowDataPacket & UserRow>>(
			`SELECT ${selectedColumns} FROM UTILISATEUR u${whereClause}`
		);

		if (rows.length == 0) {
			logWithUser(
				event as RequestEvent,
				'info',
				isStudentsAction ? 'No students found in the database.' : 'No users found in the database.'
			);
			return new Response(JSON.stringify({ message: 'Table Vide' }), {
				status: 400
			});
		}

		const userTab = rows.map((row) => mapUserRow(row));
		const scopeLabel = isStudentsAction ? 'Students' : 'Users';
		const visibilityLabel = isPrivateAction ? 'restricted' : 'public';
		logWithUser(
			event as RequestEvent,
			'info',
			`${scopeLabel} (${visibilityLabel}) retrieved successfully. Total: ${userTab.length}.`
		);

		return new Response(
			JSON.stringify({
				message: `${isStudentsAction ? 'Étudiants' : 'Utilisateurs'} récupérés avec succès (${visibilityLabel}).`,
				userTab
			})
		);
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error fetching users: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}

export async function POST({ request, ...event }: RequestEvent) {
	const { data } = await request.json();
	const user: User = data;
	try {
		const [rows] = await pool.query<RowDataPacket[]>(
			'SELECT ID FROM UTILISATEUR WHERE EMAIL_UNIVERSITAIRE = ?',
			[user.univEmail]
		);
		if (rows.length > 0) {
			logWithUser(event as RequestEvent, 'warn', 'Attempt to create user with an existing email.');
			return new Response(JSON.stringify({ message: 'Cet email est déjà utilisé.' }), {
				status: 400
			});
		}

		const hashedPassword = await bcrypt.hash(user.password, 10);

		await pool.query(
			'INSERT INTO UTILISATEUR (ID,PRENOM, NOM, MOT_DE_PASSE,TELEPHONE,EMAIL_UNIVERSITAIRE,ROLES) VALUES (?, ?, ?, ?, ?,?,?)',
			[
				user.id,
				user.name,
				user.lastName,
				hashedPassword,
				user.phone,
				user.univEmail,
				user.role.toUpperCase()
			]
		);
		try {
			await sendMail({
				toEmail: user.univEmail,
				text: `Bienvenue à l'IUT LYON 1  ${user.name + ' ' + user.lastName} , votre compte a été créé avec succès.
				IDENTIFIANT : ${user.univEmail}
				MOT DE PASSE : ${user.password}
				Vous pouvez maintenant vous connecter à l'application.`,
				subject: 'Création de compte'
			});
		} catch (mailError) {
			console.error('Erreur envoi email création compte', mailError);
		}
		logWithUser(event as RequestEvent, 'info', 'User created successfully.');
		return new Response(
			JSON.stringify({
				message: 'Utilisateur créé avec succès. Redirection...'
			}),
			{ status: 201 }
		);
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', 'Error creating user.');
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
export async function DELETE({ url, ...event }: RequestEvent) {
	const userId = Number(url.searchParams.get('userId'));
	try {
		const [rows] = await pool.query<RowDataPacket[]>(
			'SELECT EMAIL_UNIVERSITAIRE,ROLES FROM UTILISATEUR WHERE ID = ?',
			[userId]
		);
		const userEmail = rows[0].EMAIL_UNIVERSITAIRE;
		const roleUser = rows[0].ROLES;
		try {
			await sendMail({
				toEmail: userEmail,
				text: 'Votre compte a été supprimé.',
				subject: 'Suppression de compte'
			});
			await pool.query('DELETE FROM UTILISATEUR WHERE ID = ?', [userId]);
			switch (roleUser) {
				case 'ETUDIANT':
					await pool.query('DELETE FROM ETUDIANT WHERE ID_UTILISATEUR = ?', [userId]);
					break;
				case 'ENSEIGNANT':
					await pool.query('DELTETE FROM ENSEIGNANT WHERE ID_UTILISATEUR = ?', [userId]);
					break;
				case 'RESPONSABLE':
					await pool.query('DELETE FROM RESPONSABLE_ANNEE WHERE ID_UTILISATEUR = ?', [userId]);
					break;
				case 'SECRETAIRE':
					await pool.query('DELETE FROM SECRETAIRE WHERE ID_UTILISATEUR = ?', [userId]);
					break;
			}
		} catch (mailError) {
			console.error('Erreur envoi email suppression compte', mailError);
		}

		logWithUser(event as RequestEvent, 'info', 'User deleted successfully.');
		return new Response(
			JSON.stringify({
				message: 'Utilisateur supprimé avec succès.'
			}),
			{ status: 200 }
		);
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', 'Error deleting user.');
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
export async function PUT({ request, ...event }: RequestEvent) {
	const { data } = await request.json();
	const user: User = data;
	try {
		const updateQuery =
			'UPDATE UTILISATEUR SET PRENOM = ?, NOM = ?, TELEPHONE = ?, EMAIL_UNIVERSITAIRE = ?, ROLES = ? WHERE ID = ?';
		await pool.query(updateQuery, [
			user.name,
			user.lastName,
			user.phone,
			user.univEmail,
			user.role.toUpperCase(),
			user.id
		]);
		try {
			await sendMail({
				toEmail: user.univEmail,
				text: 'Votre compte a été mis à jour avec succès.',
				subject: 'Mise à jour de compte'
			});
		} catch (mailError) {
			console.error('Erreur envoi email mise à jour compte', mailError);
		}
		logWithUser(event as RequestEvent, 'info', 'User updated successfully.');
		return new Response(
			JSON.stringify({
				message: 'Utilisateur mis à jour avec succès.'
			}),
			{ status: 200 }
		);
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', 'Error updating user.');
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
