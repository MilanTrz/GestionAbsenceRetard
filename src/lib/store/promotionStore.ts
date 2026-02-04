import { writable, get as getStoreValue } from 'svelte/store';

function createPromotionStore() {
	const isBrowser = typeof window !== 'undefined';
	const stored = isBrowser ? localStorage.getItem('selectedPromotion') : null;
	const data = stored ? stored : '';

	const store = writable<string>(data);

	return {
		subscribe: store.subscribe,
		set: (value: string) => {
			if (isBrowser) localStorage.setItem('selectedPromotion', value);
			store.set(value);
		},
		clear: () => {
			if (isBrowser) localStorage.removeItem('selectedPromotion');
			store.set('');
		},
		get: () => {
			return getStoreValue(store);
		}
	};
}

export const promotionStore = createPromotionStore();
