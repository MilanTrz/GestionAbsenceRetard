export type AbsenceType = 'Absence' | 'Retard';

export type AbsenceStatus = 'En attente' | 'Justifiée' | 'Injustifiée';

export type JustificationStatus =
	| 'A fournir'
	| 'Reçue'
	| 'Invalide'
	| 'Sans justification'
	| 'Approuvée'
	| 'Rejetée'
	| 'En attente';

export type AbsenceRecord = {
	id: string;
	type: AbsenceType;
	absenceDate: string;
	// Optional end date/time when an absence spans a period
	absenceEndDate?: string;
	dateRecorded: string;
	reason?: string;
	justificationStatus: JustificationStatus;
	courseName?: string;
	courseCode?: string;
};

export type Absence = {
	id: number;
	studentId: string;
	seanceId: number;
	type: string;
	date: string;
	enteredBy: string;
	reason: string;
	impactDs?: boolean;
};

export type TypeFilterValue = 'all' | AbsenceType;

export type StatusFilterValue = 'all' | AbsenceStatus;

export type JustificationStatusFilter = 'all' | 'En attente' | 'Approuvée' | 'Rejetée';

export type JustificationRecord = {
	id: string;
	title: string;
	description: string;
	dateSubmitted: string;
	status: 'En attente' | 'Approuvée' | 'Rejetée';
	absenceStartDate: string;
	absenceEndDate?: string;
	documentUrl?: string;
	rejectionReason?: string;
};
