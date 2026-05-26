import { beforeEach, describe, expect, it, vi } from 'vitest';

const { queryMock, logWithUserMock, hashMock, isTokenValidMock } = vi.hoisted(() => ({
	queryMock: vi.fn(),
	logWithUserMock: vi.fn(),
	hashMock: vi.fn(),
	isTokenValidMock: vi.fn()
}));

vi.mock('$lib/server/db.js', () => ({
	default: {
		query: queryMock
	}
}));

vi.mock('$lib/server/logger', () => ({
	logWithUser: logWithUserMock
}));

vi.mock('$lib/utils/password-token', () => ({
	isTokenValid: isTokenValidMock
}));

vi.mock('bcryptjs', () => ({
	default: {
		hash: hashMock
	}
}));

import { GET, POST } from './+server';

describe('GET /api/password-init', () => {
	beforeEach(() => {
		queryMock.mockReset();
		logWithUserMock.mockReset();
		isTokenValidMock.mockReset();
		hashMock.mockReset();
	});

	it('rejects missing token', async () => {
		const response = await GET({ url: new URL('http://localhost/api/password-init') } as Parameters<typeof GET>[0]);
		const body = await response.json();

		expect(response.status).toBe(400);
		expect(body).toEqual({ message: 'Token manquant.', valid: false });
	});
});

describe('POST /api/password-init', () => {
	beforeEach(() => {
		queryMock.mockReset();
		logWithUserMock.mockReset();
		isTokenValidMock.mockReset();
		hashMock.mockReset();
	});

	it('rejects short passwords before touching the database', async () => {
		const request = new Request('http://localhost/api/password-init', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ token: 'abc', password: 'short' })
		});

		const response = await POST({ request } as Parameters<typeof POST>[0]);
		const body = await response.json();

		expect(response.status).toBe(400);
		expect(body.message).toContain('au moins 8 caractères');
		expect(queryMock).not.toHaveBeenCalled();
	});
});
