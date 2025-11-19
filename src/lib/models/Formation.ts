import type { Groupe } from "./Group";

export interface Formation {
    nom: string;
    annee: number;
    groupes: Groupe[];
}