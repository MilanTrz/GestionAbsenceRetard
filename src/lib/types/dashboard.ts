import type { AbsenceStatus, AbsenceType, JustificationStatus } from './absences';

export type AlertBanner = {
	type: 'warning' | 'info';
	title: string;
	description: string;
	action?: string;
};

export type DashboardAbsenceRow = {
	id: string;
	absenceDate: string;
	dateRecorded: string;
	type: AbsenceType;
	justificationStatus: JustificationStatus;
	courseName?: string;
	courseCode?: string;
};

export type Notification = {
	title: string;
	detail: string;
	timeAgo: string;
	dotColor: string;
};
