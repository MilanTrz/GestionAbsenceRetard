export interface UserBase {
	id: number;
	name: string;
	lastName: string;
	phone: string;
	univEmail: string;
	role: string;
	groupe?: string;
	domaine?: string;
}

export interface UserRow {
	ID: number;
	PRENOM: string;
	NOM: string;
	MOT_DE_PASSE?: string;
	TELEPHONE: string;
	EMAIL_UNIVERSITAIRE: string;
	ROLES: string;
}

export type UserPublic = UserBase;

export interface UserPrivate extends UserBase {
	password: string;
}

export type User = UserPrivate;
