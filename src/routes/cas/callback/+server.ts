import { redirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import jwt from 'jsonwebtoken';
import pool from '$lib/server/db';
import { env } from '$env/dynamic/private';
import { logWithUser } from '$lib/server/logger';

const CAS_BASE_URL = env.CAS_BASE_URL;
const BACKEND_CALLBACK_URL = env.BACKEND_CALLBACK_URL;
const JWT_SECRET = env.JWT_SECRET || 'mon_super_secret_pour_jwt';

async function validateCASTicket(ticket: string) {
	const validationUrl = `${CAS_BASE_URL}/validate?ticket=${encodeURIComponent(ticket)}&service=${encodeURIComponent(BACKEND_CALLBACK_URL || '')}`;
	const response = await fetch(validationUrl);
	const text = (await response.text()).split('\n')[1]?.trim() || '';
	return text;
}

export async function GET(event: RequestEvent) {
	const { url, cookies } = event;
	const ticket = url.searchParams.get('ticket');

	if (!ticket) {
		throw redirect(303, '/login?error=No CAS ticket provided');
	}

	try {
		const uid = await validateCASTicket(ticket);
		console.log(`Validated CAS ticket for user: ${uid}`);
		if (!uid) {
			throw new Error('CAS ticket validation failed');
		}
		const newuid = Number.parseInt(uid.replace('p', '1'));
		console.log(`Transformed UID: ${newuid}`);
		const [rows] = (await pool.query('SELECT ID, ROLES FROM UTILISATEUR WHERE ID = ?', [
			newuid
		])) as [Array<{ ID: number; ROLES: string }>, unknown];

		if (rows.length === 0) {
			throw new Error('User not found in database');
		}

		const user = rows[0];
		console.log(`Fetched user from DB: ID=${user.ID}, ROLES=${user.ROLES}`);
		const jwtToken = jwt.sign({ id: user.ID, userRole: user.ROLES }, JWT_SECRET, {
			expiresIn: '7d'
		});

		cookies.set('session', jwtToken, {
			httpOnly: true,
			secure: env.NODE_ENV === 'production',
			sameSite: 'lax',
			path: '/'
		});
		console.log(`User ${user.ID} logged in with roles: ${user.ROLES}`);
		logWithUser(event, 'info', `CAS user ${user.ID} logged in`);
	} catch (error) {
		const msg = error instanceof Error ? error.message : String(error);
		logWithUser(event, 'error', `CAS login error: ${msg}`);
		throw redirect(303, `/login?error=${encodeURIComponent(msg)}`);
	}

	throw redirect(303, '/');
}
