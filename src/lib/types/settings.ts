import type { RowDataPacket } from 'mysql2';

export type SettingsRow = RowDataPacket & {
	SEUILALERTE: number;
	DELAISJUSTIFICATION: number;
	SEUILABSENCE: number;
};

export type SettingsPayload = {
	alertDelay: number;
	justificationDeadline: number;
	delayThreshold: number;
};
