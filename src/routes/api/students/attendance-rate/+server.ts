import { json } from '@sveltejs/kit';

import pool from '$lib/server/db';
import { validateRequired, createErrorResponse, toSqlDate } from '$lib/server/api-helpers';
import {
	calculateAttendancePercent,
	getAttendanceRateQuery,
	getCurrentAcademicYear,
	getAcademicYearDateRange,
	getSemesterDateRange
} from '$lib/server/attendance-helpers';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from '../$types';
export const GET = async ({ url, ...event }: RequestEvent) => {
	try {
		const studentId = url.searchParams.get('studentId');
		const validation = validateRequired(studentId, 'studentId');
		if (!validation.valid) return validation.response;

		const studentQuery = `
			SELECT ID
			FROM ETUDIANT
			WHERE ID_UTILISATEUR = ?
			LIMIT 1
		`;
		const [studentRows] = await pool.query(studentQuery, [validation.value]);
		const student = (studentRows as unknown[])[0] as Record<string, unknown> | undefined;

		if (!student?.ID) {
			return json({
				attendanceRate: 0,
				attendanceRateFormatted: '0%',
				totalSessions: 0,
				totalAbsences: 0,
				presentSessions: 0
			});
		}

		const actualStudentId = student.ID as number;

		const scope = url.searchParams.get('scope');
		const semesterNumRaw = url.searchParams.get('semesterNum');
		const semesterNum = semesterNumRaw ? Number.parseInt(semesterNumRaw) : Number.NaN;
		const startDate = toSqlDate(url.searchParams.get('startDate'));
		const endDate = toSqlDate(url.searchParams.get('endDate'));

		const { year: currentAcademicYear } = getCurrentAcademicYear();
		let rangeStart: string | null = null;
		let rangeEnd: string | null = null;
		let rangeEndExclusive = false;

		if (scope === 'academicYear') {
			const range = getAcademicYearDateRange(currentAcademicYear);
			rangeStart = range.start;
			rangeEnd = range.end;
			rangeEndExclusive = true;
		} else if (scope === 'semester' && !Number.isNaN(semesterNum)) {
			const range = getSemesterDateRange(semesterNum, currentAcademicYear);
			rangeStart = range.start;
			rangeEnd = range.end;
			rangeEndExclusive = true;
		} else if (scope === 'range' || startDate || endDate) {
			rangeStart = startDate || null;
			rangeEnd = endDate || null;
		}

		const sessionWhereParts: string[] = ['s.ID_GROUPE = e.ID_GROUPE'];
		const sessionParams: (string | number)[] = [];
		if (rangeStart) {
			sessionWhereParts.push('DATE(s.DATE_SEANCE) >= ?');
			sessionParams.push(rangeStart);
		}
		if (rangeEnd) {
			sessionWhereParts.push(`DATE(s.DATE_SEANCE) ${rangeEndExclusive ? '<' : '<='} ?`);
			sessionParams.push(rangeEnd);
		}

		const absenceWhereParts: string[] = ['a.ID_ETUDIANT = ?'];
		const absenceParams: (string | number)[] = [actualStudentId];
		if (rangeStart) {
			absenceWhereParts.push('DATE(COALESCE(a.FIN_ABSENCE, a.DEBUT_ABSENCE)) >= ?');
			absenceParams.push(rangeStart);
		}
		if (rangeEnd) {
			absenceWhereParts.push(`DATE(a.DEBUT_ABSENCE) ${rangeEndExclusive ? '<' : '<='} ?`);
			absenceParams.push(rangeEnd);
		}

		const retardWhereParts: string[] = ['r.ID_ETUDIANT = ?'];
		const retardParams: (string | number)[] = [actualStudentId];
		if (rangeStart) {
			retardWhereParts.push('DATE(s.DATE_SEANCE) >= ?');
			retardParams.push(rangeStart);
		}
		if (rangeEnd) {
			retardWhereParts.push(`DATE(s.DATE_SEANCE) ${rangeEndExclusive ? '<' : '<='} ?`);
			retardParams.push(rangeEnd);
		}

		// Use common attendance rate query
		const {
			select: attendanceSelect,
			baseFrom: attendanceFrom,
			joinAbsence
		} = getAttendanceRateQuery();

		const statsQuery = `
			SELECT 
				${attendanceSelect}
			${attendanceFrom}
			${joinAbsence}
			WHERE ${sessionWhereParts.join(' AND ')}
		`;

		const [result] = await pool.query(statsQuery, [actualStudentId, ...sessionParams]);
		const rows = result as Array<{
			totalSessions: number;
			missedSessions: number;
			presentSessions: number;
		}>;

		if (!rows || rows.length === 0) {
			return json({
				attendanceRate: 0,
				attendanceRateFormatted: '0%',
				totalSessions: 0,
				totalAbsences: 0,
				presentSessions: 0
			});
		}

		const totalSessions = rows[0].totalSessions || 0;
		const missedSessions = rows[0].missedSessions || 0;
		const presentSessions = rows[0].presentSessions || 0;

		// Calculate attendance rate
		const attendanceRate = calculateAttendancePercent(totalSessions, missedSessions);

		const absenceStatsQuery = `
			SELECT
				COUNT(DISTINCT a.id) as totalAbsences,
				COALESCE(SUM(CASE WHEN a.JUSTIFIEE = 1 THEN 1 ELSE 0 END), 0) as justified,
				COALESCE(SUM(CASE WHEN a.JUSTIFIEE = 0 THEN 1 ELSE 0 END), 0) as unjustified,
				COALESCE(SUM(CASE WHEN j.STATUT_VALIDATION = 'En attente' THEN 1 ELSE 0 END), 0) as pending
			FROM ABSENCE a
			LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE
			WHERE ${absenceWhereParts.join(' AND ')}
		`;

		const [absenceStatsRows] = await pool.query(absenceStatsQuery, absenceParams);
		const absenceStats = (absenceStatsRows as Array<Record<string, unknown>>)[0] || {};

		const retardsQuery = `
			SELECT COUNT(*) as totalRetards
			FROM RETARD r
			INNER JOIN SEANCE s ON r.ID_SEANCE = s.id
			WHERE ${retardWhereParts.join(' AND ')}
		`;

		const [retardRows] = await pool.query(retardsQuery, retardParams);
		const retardStats = (retardRows as Array<Record<string, unknown>>)[0] || {};
		const totalRetards = (retardStats.totalRetards as number) || 0;
		logWithUser(
			event as RequestEvent,
			'info',
			`Attendance rate statistics retrieved successfully for student ${actualStudentId}. Total sessions: ${totalSessions}, Total absences: ${(absenceStats.totalAbsences as number) || 0}, Total retards: ${totalRetards}.`
		);
		return json({
			attendanceRate: attendanceRate,
			attendanceRateFormatted: `${attendanceRate}%`,
			totalSessions,
			totalAbsences: (absenceStats.totalAbsences as number) || 0,
			presentSessions,
			justified: (absenceStats.justified as number) || 0,
			unjustified: (absenceStats.unjustified as number) || 0,
			pending: (absenceStats.pending as number) || 0,
			totalRetards,
			totalCourses: totalSessions
		});
	} catch (error) {
		logWithUser(
			event as RequestEvent,
			'error',
			`Error fetching attendance rate for student : ${error}`
		);
		return createErrorResponse(error, 'Error fetching attendance rate');
	}
};
