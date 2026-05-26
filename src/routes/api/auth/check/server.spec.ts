import { beforeEach, describe, expect, it, vi } from 'vitest';

const { queryMock } = vi.hoisted(() => ({
	queryMock: vi.fn()
}));

vi.mock('$lib/server/db.js', () => ({
	default: {
		query: queryMock
	}
}));

import { GET } from './+server';

describe('GET /api/auth/check', () => {
	beforeEach(() => {
		queryMock.mockReset();
	});

	it('returns the user from locals', async () => {
		queryMock.mockResolvedValueOnce([[{
			ID: 12537184,
			PRENOM: 'Killian',
			NOM: 'Duboucher',
			TELEPHONE: '0600000000',
			EMAIL_UNIVERSITAIRE: 'killian@example.test',
			ROLES: 'ETUDIANT'
		}]]);
		queryMock.mockResolvedValueOnce([[{ NOMGROUPE: 'L1A', NOMFORMATION: 'Licence Informatique' }]]);

		const user = { id: 12537184, userRole: 'ETUDIANT' };
		const response = await GET({ locals: { user } } as Parameters<typeof GET>[0]);
		const body = await response.json();

		expect(response.status).toBe(200);
		expect(body).toEqual({
			user: {
				userId: 12537184,
				userName: 'Killian Duboucher',
				userEmail: 'killian@example.test',
				userStudentClass: 'L1A Licence Informatique',
				userPhoneNumber: '0600000000',
				userRole: 'ETUDIANT'
			}
		});
		expect(response.headers.get('Content-Type')).toContain('application/json');
	});

	it('returns null when no user is in locals', async () => {
		const response = await GET({ locals: { user: null } } as Parameters<typeof GET>[0]);
		const body = await response.json();

		expect(response.status).toBe(200);
		expect(body).toEqual({ user: null });
		expect(queryMock).not.toHaveBeenCalled();
	});
});
