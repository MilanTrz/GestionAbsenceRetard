// +page.server.ts
import type { PageServerLoad } from './$types';
import { pool } from '$lib/server/db';

function semesterRange(now = new Date()) {
	// Semestre 2: Jan -> Jun ; Semestre 1: Sep -> Dec (modèle classique)
	const y = now.getFullYear();
	const m = now.getMonth(); // 0=Jan
	if (m <= 5) {
		return { start: new Date(y, 0, 1), end: new Date(y, 5, 30, 23, 59, 59) };
	}
	return { start: new Date(y, 8, 1), end: new Date(y, 11, 31, 23, 59, 59) };
}

function monthRange(now = new Date()) {
	const y = now.getFullYear();
	const m = now.getMonth();
	return {
		start: new Date(y, m, 1),
		end: new Date(y, m + 1, 0, 23, 59, 59)
	};
}

export const load: PageServerLoad = async () => {
	const now = new Date();
	const sem = semesterRange(now);
	const mon = monthRange(now);

	const [[absRow]] = await pool.query<any[]>(
		`
		SELECT COUNT(*) AS totalAbsences
		FROM ABSENCE a
		JOIN SEANCE s ON s.ID = a.ID_SEANCE
		WHERE s.DATE_SEANCE BETWEEN ? AND ?
		`,
		[sem.start, sem.end]
	);

	const [[lateRow]] = await pool.query<any[]>(
		`
		SELECT COUNT(*) AS totalRetards
		FROM RETARD r
		JOIN SEANCE s ON s.ID = r.ID_SEANCE
		WHERE s.DATE_SEANCE BETWEEN ? AND ?
		`,
		[mon.start, mon.end]
	);

	return {
		stats: {
			totalAbsences: Number(absRow?.totalAbsences ?? 0),
			totalRetards: Number(lateRow?.totalRetards ?? 0)
		}
	};
};
