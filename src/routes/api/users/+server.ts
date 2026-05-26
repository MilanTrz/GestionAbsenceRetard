import type { RowDataPacket } from 'mysql2';
import type { User, UserPublic, UserRow } from '$lib/models/User';
import pool from '$lib/server/db';
import type { RequestEvent } from '@sveltejs/kit';
import { sendMail } from '$lib/utils/send-mail';
import { logWithUser } from '$lib/server/logger';
import { generatePasswordResetToken, getPasswordTokenExpiration } from '$lib/utils/password-token';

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
				message: `${isStudentsAction ? '├ëtudiants' : 'Utilisateurs'} r├®cup├®r├®s avec succ├¿s (${visibilityLabel}).`,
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
			return new Response(JSON.stringify({ message: 'Cet email est d├®j├á utilis├®.' }), {
				status: 400
			});
		}

		// Insert user without password
		await pool.query(
			'INSERT INTO UTILISATEUR (ID, PRENOM, NOM, MOT_DE_PASSE, TELEPHONE, EMAIL_UNIVERSITAIRE, ROLES) VALUES (?, ?, ?, ?, ?, ?, ?)',
			[user.id, user.name, user.lastName, null, user.phone, user.univEmail, user.role]
		);

		// Generate password reset token
		const resetToken = generatePasswordResetToken();
		const tokenExpires = getPasswordTokenExpiration();

		// Store token in PASSWORD_RESET_TOKENS table
		await pool.query(
			'INSERT INTO PASSWORD_RESET_TOKENS (USER_ID, TOKEN, EXPIRES_AT) VALUES (?, ?, ?)',
			[user.id, resetToken, tokenExpires]
		);

		try {
			const passwordInitURL = `${new URL(request.url).origin}/password-init?token=${resetToken}`;
			await sendMail({
				toEmail: user.univEmail,
				text: `Bienvenue ├á l'IUT LYON 1 ${user.name + ' ' + user.lastName}! 
				
Votre compte a ├®t├® cr├®├® avec succ├¿s. Cliquez sur le lien ci-dessous pour d├®finir votre mot de passe:

${passwordInitURL}

Ce lien expire dans 48 heures.`,
				subject: 'Cr├®ation de compte - D├®finir votre mot de passe'
			});
		} catch (mailError) {
			console.error('Erreur envoi email cr├®ation compte', mailError);
		}
		logWithUser(event as RequestEvent, 'info', 'User created successfully.');
		return new Response(
			JSON.stringify({
				message:
					'Utilisateur cr├®├® avec succ├¿s. Un email a ├®t├® envoy├® pour initialiser le mot de passe.'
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
			'SELECT EMAIL_UNIVERSITAIRE FROM UTILISATEUR WHERE ID = ?',
			[userId]
		);
		const userEmail = rows[0].EMAIL_UNIVERSITAIRE;
		try {
			await sendMail({
				toEmail: userEmail,
				text: 'Votre compte a ├®t├® supprim├®.',
				subject: 'Suppression de compte'
			});
		} catch (mailError) {
			console.error('Erreur envoi email suppression compte', mailError);
		}
		await pool.query('DELETE FROM UTILISATEUR WHERE ID = ?', [userId]);
		logWithUser(event as RequestEvent, 'info', 'User deleted successfully.');
		return new Response(
			JSON.stringify({
				message: 'Utilisateur supprim├® avec succ├¿s.'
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
			user.role,
			user.id
		]);
		try {
			await sendMail({
				toEmail: user.univEmail,
				text: 'Votre compte a ├®t├® mis ├á jour avec succ├¿s.',
				subject: 'Mise ├á jour de compte'
			});
		} catch (mailError) {
			console.error('Erreur envoi email mise ├á jour compte', mailError);
		}
		logWithUser(event as RequestEvent, 'info', 'User updated successfully.');
		return new Response(
			JSON.stringify({
				message: 'Utilisateur mis ├á jour avec succ├¿s.'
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
