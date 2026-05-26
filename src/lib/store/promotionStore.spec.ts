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

describe('promotionStore', () => {
	it('hydrates from stored JSON and updates localStorage', async () => {
		const { local } = setupBrowserStorage();
		local.setItem(
			'selectedPromotion',
			JSON.stringify({
				promotionName: 'RA3A',
				alertsCount: 2
			})
		);

		vi.resetModules();
		const { promotionStore } = await import('./promotionStore');

		expect(promotionStore.get()).toEqual({ promotionName: 'RA3A', alertsCount: 2 });

		promotionStore.setPromotion('RA3B');
		expect(promotionStore.get()).toEqual({ promotionName: 'RA3B', alertsCount: 2 });
		expect(local.getItem('selectedPromotion')).toBe(
			JSON.stringify({ promotionName: 'RA3B', alertsCount: 2 })
		);
	}, 10000);

	it('falls back when stored value is not JSON', async () => {
		const { local } = setupBrowserStorage();
		local.setItem('selectedPromotion', 'Legacy Name');

		vi.resetModules();
		const { promotionStore } = await import('./promotionStore');
		expect(promotionStore.get()).toEqual({ promotionName: 'Legacy Name', alertsCount: 0 });
	}, 10000);

	it('clears storage', async () => {
		const { local } = setupBrowserStorage();
		local.setItem(
			'selectedPromotion',
			JSON.stringify({
				promotionName: 'RA3A',
				alertsCount: 1
			})
		);

		vi.resetModules();
		const { promotionStore } = await import('./promotionStore');
		promotionStore.clear();
		expect(promotionStore.get()).toEqual({ promotionName: '', alertsCount: 0 });
		expect(local.getItem('selectedPromotion')).toBeNull();
	});
});
