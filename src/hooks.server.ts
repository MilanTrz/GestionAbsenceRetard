import { redirect, type Handle } from '@sveltejs/kit';
import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'peytavie_samba_les_meilleurs_profs';
const EXPORT_ABSENT_PASSWORD = process.env.EXPORT_ABSENT_PASSWORD;

const roleRedirectMap: Record<string, string> = {
	ADMINISTRATEUR: '/admin',
	SECRETAIRE: '/secretary',
	RESPONSABLE: '/manager',
	ENSEIGNANT: '/teacher',
	ETUDIANT: '/student'
};

const protectedRouteRoles: Array<{ prefix: string; roles: string[] }> = [
	{ prefix: '/admin', roles: ['ADMINISTRATEUR'] },
	{ prefix: '/secretary', roles: ['SECRETAIRE'] },
	{ prefix: '/manager', roles: ['RESPONSABLE'] },
	{ prefix: '/teacher', roles: ['ENSEIGNANT', 'RESPONSABLE'] },
	{ prefix: '/student', roles: ['ETUDIANT'] }
];

const publicPaths = new Set([
	'/login',
	'/',
	'/password-init',
	'/api/password-init',
	'/api/cas/login',
	'/cas/callback',
	'/api/docs'
]);

function getRoles(roleValue: string) {
	return roleValue
		.split(',')
		.map((item) => item.trim().toUpperCase())
		.filter(Boolean);
}

function getPrimaryRoute(roles: string[]) {
	for (const role of Object.keys(roleRedirectMap)) {
		if (roles.includes(role)) {
			return roleRedirectMap[role];
		}
	}
	return '/login';
}

function isPublicAsset(pathname: string) {
	return (
		pathname.startsWith('/_app') ||
		pathname.startsWith('/favicon') ||
		pathname.startsWith('/robots.txt') ||
		pathname.startsWith('/src/')
	);
}

function canAccessExportAbsentWithPassword(event: Parameters<Handle>[0]['event']) {
	const normalizedPathname = event.url.pathname.replace(/\/+$/, '') || '/';
	const isExportAbsentRoute = normalizedPathname === '/api/export/exportAbsent';

	if (!isExportAbsentRoute) {
		return false;
	}

	if (!EXPORT_ABSENT_PASSWORD) {
		return false;
	}

	const providedPassword = event.url.searchParams.get('token');
	return providedPassword === EXPORT_ABSENT_PASSWORD;
}

export const handle: Handle = async ({ event, resolve }) => {
	const token = event.cookies.get('session');
	const pathname = event.url.pathname;
	if (token) {
		try {
			if (!SECRET) {
				console.log('check SECRET');
				throw new Error('JWT_SECRET is not configured');
			}
			const decoded = jwt.verify(token, SECRET) as { id: number; userRole: string };
			event.locals.user = { id: decoded.id, userRole: decoded.userRole };
		} catch {
			event.locals.user = null;
		}
	} else {
		event.locals.user = null;
	}

	if (isPublicAsset(pathname)) {
		return resolve(event);
	}

	if (!event.locals.user) {
		if (
			publicPaths.has(pathname) ||
			pathname.startsWith('/api/auth/check') ||
			canAccessExportAbsentWithPassword(event)
		) {
			return resolve(event);
		}

		if (pathname.startsWith('/api')) {
			return new Response(JSON.stringify({ message: 'Non authentifié' }), {
				status: 401,
				headers: { 'Content-Type': 'application/json' }
			});
		}

		throw redirect(303, '/login');
	}

	const roles = getRoles(event.locals.user.userRole);
	if (pathname === '/login') {
		throw redirect(303, getPrimaryRoute(roles));
	}

	const matchedRoute = protectedRouteRoles.find((route) => pathname.startsWith(route.prefix));
	if (matchedRoute) {
		const hasAccess = matchedRoute.roles.some((role) => roles.includes(role));
		if (!hasAccess) {
			throw redirect(303, getPrimaryRoute(roles));
		}
	}

	return resolve(event);
};
