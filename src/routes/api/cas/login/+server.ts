import { error, redirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';

const CAS_BASE_URL = env.CAS_BASE_URL;
const BACKEND_CALLBACK_URL = env.BACKEND_CALLBACK_URL;

export async function GET(event: RequestEvent) {
	const { cookies } = event;

	const state = crypto.randomUUID();
	cookies.set('casState', state, {
		httpOnly: true,
		secure: env.NODE_ENV === 'production',
		sameSite: 'lax',
		path: '/',
		maxAge: 60 * 10
	});

	if (!CAS_BASE_URL) {
		throw error(500, 'CAS_BASE_URL is not configured');
	}

	const loginUrl = new URL(CAS_BASE_URL);
	loginUrl.searchParams.set('service', BACKEND_CALLBACK_URL || '');

	throw redirect(303, loginUrl.toString());
}
