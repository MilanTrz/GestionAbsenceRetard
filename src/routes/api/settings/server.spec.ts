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

import { PUT } from './+server';

describe('PUT /api/settings', () => {
	beforeEach(() => {
		queryMock.mockReset();
		logWithUserMock.mockReset();
	});

	it('updates settings and returns success response', async () => {
		queryMock.mockResolvedValueOnce([{}]);

		const request = new Request('http://localhost/api/settings', {
			method: 'PUT',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({
				alertDelay: 4,
				justificationDeadline: 5,
				delayThreshold: '15%'
			})
		});

		const response = await PUT({ request } as Parameters<typeof PUT>[0]);
		const body = await response.json();

		expect(queryMock).toHaveBeenCalledWith(expect.stringContaining('UPDATE PARAMETRES'), [
			4,
			5,
			'15%'
		]);
		expect(response.status).toBe(201);
		expect(body.message).toBe('Update avec succès');
	});

	it('returns 500 when update fails', async () => {
		queryMock.mockRejectedValueOnce(new Error('update failed'));

		const request = new Request('http://localhost/api/settings', {
			method: 'PUT',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({
				alertDelay: 4,
				justificationDeadline: 5,
				delayThreshold: '15%'
			})
		});

		const response = await PUT({ request } as Parameters<typeof PUT>[0]);
		const body = await response.json();

		expect(response.status).toBe(500);
		expect(body.message).toContain('Erreur serveur.');
	});
});
