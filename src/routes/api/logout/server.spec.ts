import { describe, expect, it, vi } from 'vitest';

import { POST } from './+server';

describe('POST /api/logout', () => {
	it('clears the session cookie and returns 200', async () => {
		const setCookie = vi.fn();
		const response = await POST({ cookies: { set: setCookie } } as unknown as Parameters<typeof POST>[0]);
		const body = await response.json();

		expect(setCookie).toHaveBeenCalledWith(
			'session',
			'',
			expect.objectContaining({
				path: '/',
				httpOnly: true,
				secure: true,
				sameSite: 'strict',
				maxAge: 0
			})
		);
		expect(response.status).toBe(200);
		expect(body).toEqual({ message: 'Redirection' });
	});
});
