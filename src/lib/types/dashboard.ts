import type { AbsenceType, ImpactedCourse, JustificationStatus } from './absences';

export type AlertBanner = {
	type: 'warning' | 'info';
	title: string;
	description: string;
	action?: string;
};

export type DashboardAbsenceRow = {
	id: string;
	absenceDate: string;
	absenceEndDate?: string;
	dateRecorded: string;
	type: AbsenceType;
	justificationStatus: JustificationStatus;
	courseName?: string;
	courseCode?: string;
	courses?: ImpactedCourse[];
	hasEvaluationImpact?: boolean;
};

export type Notification = {
	title: string;
	detail: string;
	timeAgo: string;
	dotColor: string;
};

export type NotificationData = {
	id: number;
	studentId: number;
	createdBy: string;
	dateNotification: string;
	motif: string;
	realisee: boolean;
	compteRendu: string;
	type: string;
};
