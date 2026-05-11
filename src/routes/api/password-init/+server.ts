import type { RowDataPacket } from 'mysql2';
import bcrypt from 'bcryptjs';
import pool from '$lib/server/db';
import type { RequestEvent } from '@sveltejs/kit';
import { logWithUser } from '$lib/server/logger';
import { isTokenValid } from '$lib/utils/password-token';

interface PasswordResetToken extends RowDataPacket {
	ID: number;
	USER_ID: number;
	TOKEN: string;
	EXPIRES_AT: Date;
}

/**
 * GET: Validate if a password reset token is valid
 */
export async function GET({ url, ...event }: RequestEvent) {
	const token = url.searchParams.get('token');

	if (!token) {
		return new Response(JSON.stringify({ message: 'Token manquant.', valid: false }), {
			status: 400
		});
	}

	try {
		const [rows] = await pool.query<PasswordResetToken[]>(
			'SELECT ID, USER_ID, TOKEN, EXPIRES_AT FROM PASSWORD_RESET_TOKENS WHERE TOKEN = ?',
			[token]
		);

		if (rows.length === 0) {
			logWithUser(event as RequestEvent, 'warn', 'Invalid password reset token used.');
			return new Response(
				JSON.stringify({ message: 'Token invalide.', valid: false }),
				{ status: 400 }
			);
		}

		const tokenRecord = rows[0];

		if (!isTokenValid(tokenRecord.EXPIRES_AT)) {
			logWithUser(event as RequestEvent, 'warn', 'Expired password reset token used.');
			return new Response(
				JSON.stringify({ message: 'Ce token a expiré.', valid: false }),
				{ status: 400 }
			);
		}

		return new Response(JSON.stringify({ valid: true }), { status: 200 });
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error validating password reset token: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.', valid: false }), {
			status: 500
		});
	}
}

/**
 * POST: Initialize password with valid token
 */
export async function POST({ request, ...event }: RequestEvent) {
	const { token, password } = await request.json();

	if (!token || !password) {
		return new Response(JSON.stringify({ message: 'Token et mot de passe requis.' }), {
			status: 400
		});
	}

	if (password.length < 8) {
		return new Response(
			JSON.stringify({ message: 'Le mot de passe doit contenir au moins 8 caractères.' }),
			{ status: 400 }
		);
	}

	try {
		// Get token record
		const [tokenRows] = await pool.query<PasswordResetToken[]>(
			'SELECT ID, USER_ID, TOKEN, EXPIRES_AT FROM PASSWORD_RESET_TOKENS WHERE TOKEN = ?',
			[token]
		);

		if (tokenRows.length === 0) {
			logWithUser(event as RequestEvent, 'warn', 'Invalid password reset token.');
			return new Response(JSON.stringify({ message: 'Token invalide.' }), {
				status: 400
			});
		}

		const tokenRecord = tokenRows[0];

		if (!isTokenValid(tokenRecord.EXPIRES_AT)) {
			logWithUser(event as RequestEvent, 'warn', 'Expired token used for password initialization.');
			return new Response(JSON.stringify({ message: 'Ce token a expiré.' }), {
				status: 400
			});
		}

		// Hash the new password
		const hashedPassword = await bcrypt.hash(password, 10);

		// Update user with hashed password
		await pool.query(
			'UPDATE UTILISATEUR SET MOT_DE_PASSE = ? WHERE ID = ?',
			[hashedPassword, tokenRecord.USER_ID]
		);

		// Delete token after use
		await pool.query(
			'DELETE FROM PASSWORD_RESET_TOKENS WHERE ID = ?',
			[tokenRecord.ID]
		);

		logWithUser(event as RequestEvent, 'info', 'User password initialized successfully.');
		return new Response(
			JSON.stringify({
				message: 'Mot de passe défini avec succès. Vous pouvez maintenant vous connecter.'
			}),
			{ status: 200 }
		);
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error initializing password: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
