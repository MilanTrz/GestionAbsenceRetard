import type { Groupe } from './Group';

export interface Formation {
	nom: string;
	annee: number;
	groupes: Groupe[];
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