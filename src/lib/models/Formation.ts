import type { Group } from './Group';

export interface Formation {
	id: number;
	nom: string;
	annee: number;
	groupes: Group[];
}

export interface FormationIncident {
	name: string;
	incidents: number;
}

export interface FormationResult {
	id: number;
	name: string;
	incidents: number;
	progress: number;
}
