import type { RowDataPacket } from 'mysql2';
export interface FormationRow extends RowDataPacket {
    formation_nom: string;
    ANNEE_UNIVERSITAIRE: number;
    groupe_nom: string;
    nombre_etudiants: number;
}