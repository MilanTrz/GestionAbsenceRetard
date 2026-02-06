import { writable, get as getStoreValue } from 'svelte/store';

interface PromotionData {
	promotionName: string;
	alertsCount: number;
}

function createPromotionStore() {
	const isBrowser = typeof window !== 'undefined';
	const stored = isBrowser ? localStorage.getItem('selectedPromotion') : null;

	let data: PromotionData;

	if (stored) {
		try {
			data = JSON.parse(stored);
		} catch {
			data = { promotionName: stored, alertsCount: 0 };
		}
	} else {
		data = { promotionName: '', alertsCount: 0 };
	}

	const store = writable<PromotionData>(data);

	return {
		subscribe: store.subscribe,
		set: (value: PromotionData) => {
			if (isBrowser) localStorage.setItem('selectedPromotion', JSON.stringify(value));
			store.set(value);
		},
		setPromotion: (promotionName: string) => {
			const current = getStoreValue(store);
			const newData = { ...current, promotionName };
			if (isBrowser) localStorage.setItem('selectedPromotion', JSON.stringify(newData));
			store.set(newData);
		},
		setAlertsCount: (alertsCount: number) => {
			const current = getStoreValue(store);
			const newData = { ...current, alertsCount };
			if (isBrowser) localStorage.setItem('selectedPromotion', JSON.stringify(newData));
			store.set(newData);
		},
		clear: () => {
			const emptyData: PromotionData = { promotionName: '', alertsCount: 0 };
			if (isBrowser) localStorage.removeItem('selectedPromotion');
			store.set(emptyData);
		},
		get: () => {
			return getStoreValue(store);
		}
	};
}

export const promotionStore = createPromotionStore();
