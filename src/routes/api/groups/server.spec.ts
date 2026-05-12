import { beforeEach, describe, expect, it, vi } from 'vitest';

const { queryMock, logWithUserMock } = vi.hoisted(() => ({
	queryMock: vi.fn(),
	logWithUserMock: vi.fn()
}));

vi.mock('$lib/server/db.js', () => ({
	default: {
		query: queryMock
	}
}));

vi.mock('$lib/server/logger', () => ({
	logWithUser: logWithUserMock
}));

import { GET } from './+server';

describe('GET /api/groups', () => {
	beforeEach(() => {
		queryMock.mockReset();
		logWithUserMock.mockReset();
	});

	it('returns id/name groups when X-Action=getAllGroups', async () => {
		queryMock.mockResolvedValueOnce([
			[
				{ ID: 1, NOM: 'L1A' },
				{ ID: 2, NOM: 'L1B' }
			]
		]);

		const request = new Request('http://localhost/api/groups', {
			headers: { 'X-Action': 'getAllGroups' }
		});
		const response = await GET({ request } as Parameters<typeof GET>[0]);
		const body = await response.json();

		expect(queryMock).toHaveBeenCalledWith('SELECT ID, NOM FROM GROUPE');
		expect(response.status).toBe(201);
		expect(body.groups).toEqual([
			{ id: 1, nom: 'L1A' },
			{ id: 2, nom: 'L1B' }
		]);
	});

	it('returns only group names when no action header is provided', async () => {
		queryMock.mockResolvedValueOnce([[{ NOM: 'L1A' }, { NOM: 'L1B' }]]);

		const request = new Request('http://localhost/api/groups');
		const response = await GET({ request } as Parameters<typeof GET>[0]);
		const body = await response.json();

		expect(queryMock).toHaveBeenCalledWith('SELECT NOM FROM GROUPE');
		expect(response.status).toBe(201);
		expect(body.groups).toEqual(['L1A', 'L1B']);
	});

	it('returns 500 when database query fails', async () => {
		queryMock.mockRejectedValueOnce(new Error('db down'));

		const request = new Request('http://localhost/api/groups');
		const response = await GET({ request } as Parameters<typeof GET>[0]);
		const body = await response.json();

		expect(response.status).toBe(500);
		expect(body.message).toContain('Erreur serveur.');
	});
});
