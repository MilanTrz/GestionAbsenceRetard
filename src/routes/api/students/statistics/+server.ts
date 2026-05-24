import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import { validateRequired, createErrorResponse } from '$lib/server/api-helpers';
import { getCurrentAcademicYear, calculateAttendancePercent } from '$lib/server/attendance-helpers';
import { logWithUser } from '$lib/server/logger';

export const GET: RequestHandler = async (event) => {
	const { url } = event;
	try {
		const studentId = url.searchParams.get('studentId');
		const validation = validateRequired(studentId, 'studentId');
		if (!validation.valid) return validation.response;

		const studentQuery = `
			SELECT ID, ID_GROUPE
			FROM ETUDIANT
			WHERE ID_UTILISATEUR = ?
			LIMIT 1
		`;
		const [studentRows] = await pool.query(studentQuery, [validation.value]);
		const student = (studentRows as unknown[])[0] as Record<string, unknown> | undefined;

		if (!student?.ID) {
			logWithUser(
				event,
				'warn',
				'Student record not found when fetching statistics | ' +
					JSON.stringify({ studentId: validation.value })
			);
			return json({ error: 'Student record not found' }, { status: 404 });
		}

		const actualStudentId = student.ID;
		const studentGroupId = student.ID_GROUPE as number | null;

		// Get current academic year
		const { year: currentAcademicYear, nextYear } = getCurrentAcademicYear();

		// Fetch recent absences
		const absencesQuery = `
			SELECT 
				a.id,
				'Absence' as type,
				a.DEBUT_ABSENCE as absenceDate,
				a.FIN_ABSENCE as absenceEndDate,
				CASE 
					WHEN a.JUSTIFIEE = 1 THEN 'Justifiée'
					WHEN j.STATUT_VALIDATION = 'En attente' THEN 'En attente'
					ELSE 'Injustifiée'
				END as status
			FROM ABSENCE a
			LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE
			WHERE a.ID_ETUDIANT = ?
			ORDER BY a.DEBUT_ABSENCE DESC
			LIMIT 3
		`;

		const [absenceRows] = await pool.query(absencesQuery, [actualStudentId]);
		const absenceRecords = absenceRows as Record<string, unknown>[];

		let courseByAbsence = new Map<number, Array<{ courseName?: string; courseCode?: string }>>();
		if (absenceRecords.length > 0 && studentGroupId) {
			const courseQuery = `
				SELECT 
					a.id as absenceId,
					c.INTITULE as courseName,
					c.CODE_COURS as courseCode
				FROM ABSENCE a
				INNER JOIN ETUDIANT e ON e.ID = a.ID_ETUDIANT
				INNER JOIN SEANCE s ON s.ID_GROUPE = e.ID_GROUPE
				INNER JOIN COURS c ON c.id = s.ID_COURS
				WHERE a.id IN (?)
					AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_FIN) >= a.DEBUT_ABSENCE
					AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_DEBUT) <= COALESCE(a.FIN_ABSENCE, a.DEBUT_ABSENCE)
			`;
			const [courseRows] = await pool.query(courseQuery, [
				absenceRecords.map((r) => r.id as number)
			]);
			const courses = courseRows as Record<string, unknown>[];
			courseByAbsence = courses.reduce((acc, row) => {
				const absenceId = row.absenceId as number;
				const current = acc.get(absenceId) || [];
				current.push({
					courseName: row.courseName as string | undefined,
					courseCode: row.courseCode as string | undefined
				});
				acc.set(absenceId, current);
				logWithUser(
					event,
					'info',
					'Mapped course to absence | ' +
						JSON.stringify({ absenceId, courseName: row.courseName, courseCode: row.courseCode })
				);
				return acc;
			}, new Map<number, Array<{ courseName?: string; courseCode?: string }>>());
		}

		const recentAbsences = absenceRecords.map((r) => {
			const courses = courseByAbsence.get(r.id as number) || [];
			logWithUser(
				event,
				'info',
				'Mapping recent absence record | ' + JSON.stringify({ record: r, courses })
			);
			return {
				id: r.id,
				type: r.type,
				absenceDate: r.absenceDate,
				absenceEndDate: r.absenceEndDate,
				status: r.status,
				courses: courses
			};
		});

		// Fetch per-subject statistics
		const subjectStatsQuery = `
			SELECT 
				c.INTITULE as courseName,
				COUNT(DISTINCT s.id) as totalSessions,
				COUNT(DISTINCT CASE WHEN a.id IS NOT NULL THEN s.id END) as missedSessions
			FROM SEANCE s
			INNER JOIN COURS c ON s.ID_COURS = c.id
			INNER JOIN ETUDIANT e ON e.ID = ?
			LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID
				AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_FIN) > a.DEBUT_ABSENCE
				AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_DEBUT) < a.FIN_ABSENCE
			WHERE s.ID_GROUPE = e.ID_GROUPE
				AND YEAR(s.DATE_SEANCE) IN (?, ?)
			GROUP BY c.id, c.INTITULE
			ORDER BY c.INTITULE ASC
			LIMIT 10
		`;

		const [subjectRows] = await pool.query(subjectStatsQuery, [
			actualStudentId,
			currentAcademicYear,
			nextYear
		]);
		const subjectStats = (subjectRows as unknown[]).map((row: unknown) => {
			const r = row as Record<string, unknown>;
			const totalSessions = (r.totalSessions as number) || 1;
			const missedSessions = (r.missedSessions as number) || 0;
			const percent = calculateAttendancePercent(totalSessions, missedSessions);
			logWithUser(
				event,
				'info',
				'Mapped subject statistics | ' +
					JSON.stringify({ courseName: r.courseName, totalSessions, missedSessions, percent })
			);
			return {
				courseName: r.courseName,
				percent,
				summary: `${missedSessions} absences sur ${totalSessions}`
			};
		});

		// Fetch monthly evolution (current academic year)
		const monthlyQuery = `
			SELECT 
				DATE_FORMAT(s.DATE_SEANCE, '%Y-%m') as month,
				COUNT(DISTINCT s.id) as totalSessions,
				COUNT(DISTINCT CASE WHEN a.id IS NOT NULL THEN s.id END) as missedSessions
			FROM SEANCE s
			INNER JOIN ETUDIANT e ON e.ID = ?
			LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID
				AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_FIN) > a.DEBUT_ABSENCE
				AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_DEBUT) < a.FIN_ABSENCE
			WHERE s.ID_GROUPE = e.ID_GROUPE
				AND YEAR(s.DATE_SEANCE) IN (?, ?)
			GROUP BY DATE_FORMAT(s.DATE_SEANCE, '%Y-%m')
			ORDER BY month ASC
		`;

		const [monthlyRows] = await pool.query(monthlyQuery, [
			actualStudentId,
			currentAcademicYear,
			nextYear
		]);
		const monthlyEvolution = (monthlyRows as unknown[]).map((row: unknown) => {
			const r = row as Record<string, unknown>;
			const totalSessions = (r.totalSessions as number) || 1;
			const missedSessions = (r.missedSessions as number) || 0;
			const attendancePercent = calculateAttendancePercent(totalSessions, missedSessions);
			logWithUser(
				event,
				'info',
				'Mapped monthly evolution record | ' +
					JSON.stringify({ month: r.month, totalSessions, missedSessions, attendancePercent })
			);
			return {
				month: r.month,
				attendancePercent
			};
		});
		logWithUser(
			event,
			'info',
			'Fetched statistics data | ' +
				JSON.stringify({
					recentAbsencesCount: recentAbsences.length,
					subjectStatsCount: subjectStats.length,
					monthlyEvolutionCount: monthlyEvolution.length
				})
		);
		return json({
			recentAbsences,
			subjectStats,
			monthlyEvolution
		});
	} catch (error) {
		logWithUser(event, 'error', 'Failed to fetch statistics | ' + JSON.stringify({ error }));
		return createErrorResponse(error, 'Failed to fetch statistics');
	}
};
