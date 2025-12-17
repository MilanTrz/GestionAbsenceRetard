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
	const stored = isBrowser ? sessionStorage.getItem('sessionData') : null;
	const data = stored ? JSON.parse(stored) : null;

	const store = writable<sessionData | null>(data);

	return {
		subscribe: store.subscribe,
		set: (value: sessionData) => {
			if (isBrowser) sessionStorage.setItem('sessionData', JSON.stringify(value));
			store.set(value);
		},
		clear: () => {
			if (isBrowser) sessionStorage.removeItem('sessionData');
			store.set(null);
		},
		get: () => {
			return getStoreValue(store);
		}
	};
}

export const sessionStore = createSessionStore();
