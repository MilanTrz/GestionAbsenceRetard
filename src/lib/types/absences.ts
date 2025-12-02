export type AbsenceType = 'Absence' | 'Retard';

export type AbsenceStatus = 'En attente' | 'Justifiée' | 'Injustifiée';

export type JustificationStatus = 'A fournir' | 'Reçue' | 'Invalide';

export type AbsenceRecord = {
	id: string;
	type: AbsenceType;
	periodStart: string;
	periodEnd: string;
	durationSummary: string;
	status: AbsenceStatus;
	needsJustification: boolean;
	justificationStatus?: JustificationStatus;
};

export type TypeFilterValue = 'all' | AbsenceType;

export type StatusFilterValue = 'all' | AbsenceStatus;
