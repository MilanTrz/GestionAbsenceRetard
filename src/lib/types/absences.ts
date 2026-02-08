export type AbsenceType = 'Absence' | 'Retard';

export type AbsenceStatus = 'En attente' | 'Justifiée' | 'Injustifiée' | 'Sans Justificatif';

export type AbsenceRecord = {
	id: string;
	type: AbsenceType;
	absenceDate: string;
	// Optional end date/time when an absence spans a period
	absenceEndDate?: string;
	dateRecorded: string;
	reason?: string;
	isJustified?: boolean;
	justificationStatus: AbsenceStatus;
	hasJustification?: boolean;
	courseName?: string;
	courseCode?: string;
};

export type Absence = {
	id: number;
	studentId: string;
	justified: boolean;
	date: string;
	enteredBy: string;
	reason: string;
	beginningAbsent: Date;
	endAbsent: Date;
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
