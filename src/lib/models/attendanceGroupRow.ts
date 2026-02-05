export type attendanceGroupRow = {
	groupName: string;
	attendanceRate: number;
	debug?: {
		nbEtudiants: number;
		nbSeances: number;
		totalPresences: number;
		totalAbsences: number;
		calcul: string;
	};
};
