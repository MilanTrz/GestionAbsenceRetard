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

describe('GET /api/retards/count', () => {
	beforeEach(() => {
		queryMock.mockReset();
		logWithUserMock.mockReset();
	});

	it('returns total retards without year filter', async () => {
		queryMock.mockResolvedValueOnce([[{ NBRETARD: 9 }]]);

		const response = await GET({ url: new URL('http://localhost/api/retards/count') } as Parameters<typeof GET>[0]);
		const body = await response.json();

		expect(queryMock).toHaveBeenCalledWith('SELECT count(ID) AS NBRETARD FROM RETARD', []);
		expect(response.status).toBe(200);
		expect(body).toEqual({
			message: 'Nombre de retard recupérer avec succès',
			totalRetard: 9
		});
	});

	it('filters retards for the selected academic year', async () => {
		queryMock.mockResolvedValueOnce([[{ NBRETARD: 3 }]]);

		const response = await GET({
			url: new URL('http://localhost/api/retards/count?year=2025-2026')
		} as Parameters<typeof GET>[0]);
		const body = await response.json();

		expect(queryMock).toHaveBeenCalledWith(
			'SELECT count(ID) AS NBRETARD FROM RETARD WHERE DATE_SAISIE BETWEEN ? AND ?',
			['2025-09-01', '2026-08-31']
		);
		expect(body.totalRetard).toBe(3);
	});
});
