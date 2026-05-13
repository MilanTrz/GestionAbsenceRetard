export type AbsenceType = 'Absence' | 'Retard';

export type AbsenceStatus = 'En attente' | 'Justifiée' | 'Injustifiée' | 'Sans Justificatif';

export type ImpactedCourse = {
	seanceId: number;
	courseName?: string;
	isEvaluation?: boolean;
	startDateTime?: string;
	endDateTime?: string;
};

/*
 * Représente le manquement d'un étudiant (absence ou retard).
 */
export type LackRecord = {
	id: string;
	type: AbsenceType;
	lackDate: string;
	lackEndDate?: string;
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
	absenceId: string;
	dateSubmitted: string;
	status: 'En attente' | 'Approuvée' | 'Rejetée';
	absenceStartDate: string;
	absenceEndDate?: string;
	comment?: string;
	courseName?: string;
	documentUrl?: string;
	rejectionReason?: string;
	validatedBy?: string | null;
	validationDate?: string | null;
};
