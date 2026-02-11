import { writable, get as getStoreValue } from 'svelte/store';
export type sessionData = {
	userId: number;
	userName: string;
	userEmail: string;
	userStudentClass?: string;
	userPhoneNumber: string;
	userRole: string;
};
function createSessionStore() {
	const isBrowser = typeof window !== 'undefined';
	const dataKey = 'sessionData';
	const rememberKey = 'rememberMe';

	const isRemembered = () => {
		if (!isBrowser) return false;
		return localStorage.getItem(rememberKey) === 'true';
	};

	const readStoredData = () => {
		if (!isBrowser) return null;
		const stored = isRemembered()
			? localStorage.getItem(dataKey)
			: sessionStorage.getItem(dataKey);
		if (!stored) return null;
		try {
			return JSON.parse(stored) as sessionData;
		} catch {
			return null;
		}
	};

	const store = writable<sessionData | null>(readStoredData());

	return {
		subscribe: store.subscribe,
		set: (value: sessionData, options?: { remember?: boolean }) => {
			if (isBrowser) {
				const remember = options?.remember ?? isRemembered();
				localStorage.setItem(rememberKey, remember ? 'true' : 'false');
				if (remember) {
					localStorage.setItem(dataKey, JSON.stringify(value));
					sessionStorage.removeItem(dataKey);
				} else {
					sessionStorage.setItem(dataKey, JSON.stringify(value));
					localStorage.removeItem(dataKey);
				}
			}
			store.set(value);
		},
		clear: () => {
			if (isBrowser) {
				sessionStorage.removeItem(dataKey);
				localStorage.removeItem(dataKey);
				localStorage.removeItem(rememberKey);
			}
			store.set(null);
		},
		get: () => {
			return getStoreValue(store);
		},
		getRemember: () => isRemembered()
	};
}

export const sessionStore = createSessionStore();
