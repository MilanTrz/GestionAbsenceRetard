import type { AbsenceStatus, AbsenceType, JustificationStatus } from './absences';

export type AlertBanner = {
	type: 'warning' | 'info';
	title: string;
	description: string;
	action?: string;
};

export type DashboardAbsenceRow = {
	id: string;
	periodStart: string;
	periodEnd: string;
	duration: string;
	type: AbsenceType;
	status: AbsenceStatus;
	justification: string;
	justificationStatus?: JustificationStatus;
};

export type Notification = {
	title: string;
	detail: string;
	timeAgo: string;
	dotColor: string;
};
