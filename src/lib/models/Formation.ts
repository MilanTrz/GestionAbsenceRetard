import type { Group } from './Group';

export interface Formation {
	nom: string;
	annee: number;
	groupes: Group[];
}

export interface FormationIncident {
	name: string;
	incidents: number;
}

export interface FormationResult {
	name: string;
	incidents: number;
	progress: number;
}
