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

describe('GET /api/absences/count', () => {
	beforeEach(() => {
		queryMock.mockReset();
		logWithUserMock.mockReset();
	});

	it('returns total absences without year filter', async () => {
		queryMock.mockResolvedValueOnce([[{ NBABSENCES: 12 }]]);

		const response = await GET({ url: new URL('http://localhost/api/absences/count') } as Parameters<typeof GET>[0]);
		const body = await response.json();

		expect(queryMock).toHaveBeenCalledWith('SELECT count(ID) AS NBABSENCES FROM ABSENCE', []);
		expect(response.status).toBe(200);
		expect(body).toEqual({
			message: "Nombre d'absences récupéré avec succès",
			totalAbsence: 12
		});
	});

	it('filters absences for the selected academic year', async () => {
		queryMock.mockResolvedValueOnce([[{ NBABSENCES: 4 }]]);

		const response = await GET({
			url: new URL('http://localhost/api/absences/count?year=2025-2026')
		} as Parameters<typeof GET>[0]);
		const body = await response.json();

		expect(queryMock).toHaveBeenCalledWith(
			'SELECT count(ID) AS NBABSENCES FROM ABSENCE WHERE DEBUT_ABSENCE BETWEEN ? AND ?',
			['2025-09-01', '2026-08-31']
		);
		expect(body.totalAbsence).toBe(4);
	});
});
