export type AbsenceType = 'Absence' | 'Retard';

export type AbsenceStatus = 'En attente' | 'Justifiée' | 'Injustifiée' | 'Sans Justificatif';

export type ImpactedCourse = {
	seanceId: number;
	courseName?: string;
	isEvaluation?: boolean;
	startDateTime?: string;
	endDateTime?: string;
};

export type AbsenceRecord = {
	id: string;
	type: AbsenceType;
	absenceDate: string;
	absenceEndDate?: string;
	dateRecorded: string;
	reason?: string;
	isJustified?: boolean;
	justificationStatus: AbsenceStatus;
	hasJustification?: boolean;
	courseName?: string;
	courseCode?: string;
	courses?: ImpactedCourse[];
	hasEvaluationImpact?: boolean;
};

export type Absence = {
	id: number;
	studentId: string;
	startDate: string;
	endDate: string;
	type: string;
	date: string;
	enteredBy: string;
	reason: string;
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
