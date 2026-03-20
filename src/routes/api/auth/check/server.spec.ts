import { describe, expect, it } from 'vitest';

import { GET } from './+server';

describe('GET /api/auth/check', () => {
	it('returns the user from locals', async () => {
		const user = { id: '12537184', role: 'ETUDIANT' };
		const response = await GET({ locals: { user } } as any);
		const body = await response.json();

		expect(response.status).toBe(200);
		expect(body).toEqual({ user });
		expect(response.headers.get('Content-Type')).toContain('application/json');
	});
});
