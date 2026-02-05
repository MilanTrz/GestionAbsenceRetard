import pool from './db';

/**
 * Calculate current academic year based on current date
 * Odd semesters: Sept year_N to Jan year_N+1
 * Even semesters: Feb year_N+1 to Aug year_N+1
 */
export function getCurrentAcademicYear(): { year: number; nextYear: number } {
	const currentDate = new Date();
	const currentYear = currentDate.getFullYear();
	const currentMonth = currentDate.getMonth() + 1;
	const academicYear = currentMonth >= 9 ? currentYear : currentYear - 1;
	return { year: academicYear, nextYear: academicYear + 1 };
}

export function getAcademicYearDateRange(academicYear: number): { start: string; end: string } {
	return {
		start: `${academicYear}-09-01`,
		end: `${academicYear + 1}-09-01`
	};
}

export function getSemesterDateRange(
	semesterNum: number,
	academicYear: number
): { start: string; end: string } {
	const isOdd = semesterNum % 2 === 1;
	if (isOdd) {
		return {
			start: `${academicYear}-09-01`,
			end: `${academicYear + 1}-02-01`
		};
	}
	return {
		start: `${academicYear + 1}-02-01`,
		end: `${academicYear + 1}-09-01`
	};
}

/**
 * Calculate attendance rate based on sessions
 * Used for: total presence rate, per-subject rates, monthly evolution
 */
export function calculateAttendancePercent(
	totalSessions: number,
	missedSessions: number
): number {
	if (totalSessions === 0) return 0;
	const presentSessions = totalSessions - missedSessions;
	return Math.round((presentSessions / totalSessions) * 100);
}

/**
 * Build common attendance rate query
 * Joins SEANCE with ABSENCE using overlapping time windows
 * Returns: totalSessions, missedSessions, presentSessions, attendanceRate
 */
export function getAttendanceRateQuery(): {
	select: string;
	baseFrom: string;
	joinAbsence: string;
} {
	return {
		select: `
			COUNT(DISTINCT s.id) as totalSessions,
			COUNT(DISTINCT CASE WHEN a.id IS NOT NULL THEN s.id END) as missedSessions,
			COUNT(DISTINCT s.id) - COUNT(DISTINCT CASE WHEN a.id IS NOT NULL THEN s.id END) as presentSessions
		`,
		baseFrom: `FROM SEANCE s
			INNER JOIN ETUDIANT e ON e.ID = ?`,
		joinAbsence: `LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID
			AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_FIN) >= a.DEBUT_ABSENCE
			AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_DEBUT) <= COALESCE(a.FIN_ABSENCE, a.DEBUT_ABSENCE)`
	};
}

/**
 * Get total unique absence count for a student
 * This counts each absence once, regardless of how many courses it covers
 */
export async function getUniqueAbsenceCount(
	studentId: number,
	whereClause: string = '',
	params: (string | number)[] = []
): Promise<number> {
	const query = `
		SELECT COUNT(DISTINCT a.id) as count
		FROM ABSENCE a
		WHERE a.ID_ETUDIANT = ? ${whereClause}
	`;

	const [result] = await pool.query(query, [studentId, ...params]);
	const rows = result as Array<{ count: number }>;
	return rows[0]?.count || 0;
}

/**
 * Format date in French format (dd/mm/yyyy)
 */
export function formatFrenchDate(date: string | Date): string {
	const d = typeof date === 'string' ? new Date(date) : date;
	return d.toLocaleDateString('fr-FR');
}
