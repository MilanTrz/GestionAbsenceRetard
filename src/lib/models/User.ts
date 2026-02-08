export interface User {
	id: number;
	name: string;
	lastName: string;
	password: string;
	phone: string;
	univEmail: string;
	role: string;
	groupe?: string;
	domaine?: string;
}
