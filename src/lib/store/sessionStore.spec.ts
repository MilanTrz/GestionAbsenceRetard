import { describe, expect, it, vi } from 'vitest';

class MemoryStorage {
	private store = new Map<string, string>();

	getItem(key: string) {
		return this.store.has(key) ? (this.store.get(key) ?? null) : null;
	}

	setItem(key: string, value: string) {
		this.store.set(key, String(value));
	}

	removeItem(key: string) {
		this.store.delete(key);
	}

	clear() {
		this.store.clear();
	}
}

const setupBrowserStorage = () => {
	const local = new MemoryStorage();
	const session = new MemoryStorage();
	(globalThis as { window?: unknown }).window = {};
	(globalThis as { localStorage?: Storage }).localStorage = local as unknown as Storage;
	(globalThis as { sessionStorage?: Storage }).sessionStorage = session as unknown as Storage;
	return { local, session };
};

describe('sessionStore', () => {
	it('stores session in localStorage when remember is true', async () => {
		const { local, session } = setupBrowserStorage();

		vi.resetModules();
		const { sessionStore } = await import('./sessionStore');

		sessionStore.set(
			{
				userId: 1,
				userName: 'Killian',
				userEmail: 'killian@example.test',
				userPhoneNumber: '0102030405',
				userRole: 'admin'
			},
			{ remember: true }
		);

		expect(local.getItem('rememberMe')).toBe('true');
		expect(local.getItem('sessionData')).toContain('killian@example.test');
		expect(session.getItem('sessionData')).toBeNull();

		expect(sessionStore.getRemember()).toBe(true);
	}, 10000);

	it('stores session in sessionStorage when remember is false', async () => {
		const { local, session } = setupBrowserStorage();

		vi.resetModules();
		const { sessionStore } = await import('./sessionStore');

		sessionStore.set(
			{
				userId: 2,
				userName: 'Milan',
				userEmail: 'milan@example.test',
				userPhoneNumber: '0607080910',
				userRole: 'student'
			},
			{ remember: false }
		);

		expect(local.getItem('rememberMe')).toBe('false');
		expect(local.getItem('sessionData')).toBeNull();
		expect(session.getItem('sessionData')).toContain('milan@example.test');
	}, 10000);

	it('clears both storages', async () => {
		const { local, session } = setupBrowserStorage();

		vi.resetModules();
		const { sessionStore } = await import('./sessionStore');

		sessionStore.set(
			{
				userId: 3,
				userName: 'Thimotée',
				userEmail: 'thimotee@example.test',
				userPhoneNumber: '0600000000',
				userRole: 'manager'
			},
			{ remember: true }
		);

		sessionStore.clear();
		expect(local.getItem('sessionData')).toBeNull();
		expect(session.getItem('sessionData')).toBeNull();
		expect(local.getItem('rememberMe')).toBeNull();
	});
});
