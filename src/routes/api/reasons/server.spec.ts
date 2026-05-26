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

import { DELETE, GET, POST } from './+server';

describe('GET /api/reasons', () => {
	beforeEach(() => {
		queryMock.mockReset();
		logWithUserMock.mockReset();
	});

	it('returns unique reasons from PARAMETRES', async () => {
		queryMock.mockResolvedValueOnce([[{
			TYPEMOTIF: 'Maladie, Transport, Grippe'
		}, {
			TYPEMOTIF: 'Transport, Personnel'
		}]]);

		const response = await GET({} as Parameters<typeof GET>[0]);
		const body = await response.json();

		expect(queryMock).toHaveBeenCalledWith(expect.stringContaining('SELECT TYPEMOTIF'));
		expect(response.status).toBe(200);
		expect(body).toEqual({
			reasons: ['Maladie', 'Transport', 'Grippe', 'Personnel']
		});
	});
});

describe('POST /api/reasons', () => {
	beforeEach(() => {
		queryMock.mockReset();
		logWithUserMock.mockReset();
	});

	it('adds a new reason when it does not already exist', async () => {
		queryMock.mockResolvedValueOnce([[{ TYPEMOTIF: 'Maladie, Transport' }]]);
		queryMock.mockResolvedValueOnce([{}]);

		const request = new Request('http://localhost/api/reasons', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ reason: 'Grippe' })
		});
		const response = await POST({ request } as Parameters<typeof POST>[0]);
		const body = await response.json();

		expect(response.status).toBe(200);
		expect(body).toEqual({ message: 'Motif ajouté avec succès' });
		expect(queryMock).toHaveBeenNthCalledWith(1, 'SELECT TYPEMOTIF FROM PARAMETRES LIMIT 1');
		expect(queryMock).toHaveBeenNthCalledWith(2, 'UPDATE PARAMETRES SET TYPEMOTIF = ? LIMIT 1', [
			'Maladie, Transport, Grippe'
		]);
	});

	it('rejects duplicate reasons', async () => {
		queryMock.mockResolvedValueOnce([[{ TYPEMOTIF: 'Maladie, Transport' }]]);

		const request = new Request('http://localhost/api/reasons', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ reason: 'Transport' })
		});
		const response = await POST({ request } as Parameters<typeof POST>[0]);
		const body = await response.json();

		expect(response.status).toBe(400);
		expect(body).toEqual({ message: 'Ce motif existe déjà' });
		expect(queryMock).toHaveBeenCalledTimes(1);
	});
});

describe('DELETE /api/reasons', () => {
	beforeEach(() => {
		queryMock.mockReset();
		logWithUserMock.mockReset();
	});

	it('removes a reason from PARAMETRES', async () => {
		queryMock.mockResolvedValueOnce([[{ TYPEMOTIF: 'Maladie, Transport, Grippe' }]]);
		queryMock.mockResolvedValueOnce([{}]);

		const request = new Request('http://localhost/api/reasons', {
			method: 'DELETE',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ reason: 'Transport' })
		});
		const response = await DELETE({ request } as Parameters<typeof DELETE>[0]);
		const body = await response.json();

		expect(response.status).toBe(200);
		expect(body).toEqual({ message: 'Motif supprimé avec succès' });
		expect(queryMock).toHaveBeenNthCalledWith(2, 'UPDATE PARAMETRES SET TYPEMOTIF = ? LIMIT 1', [
			'Maladie, Grippe'
		]);
	});
});
