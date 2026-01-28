import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import { validateRequired, createErrorResponse } from '$lib/server/api-helpers';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const studentId = url.searchParams.get('studentId');
		const validation = validateRequired(studentId, 'studentId');
		if (!validation.valid) return validation.response;

		// Get the actual student ID from ETUDIANT table using ID_UTILISATEUR
		const studentQuery = `
			SELECT ID, ID_GROUPE
			FROM ETUDIANT
			WHERE ID_UTILISATEUR = ?
			LIMIT 1
		`;
		const [studentRows] = await pool.query(studentQuery, [validation.value]);
		const student = (studentRows as unknown[])[0] as Record<string, unknown> | undefined;

		if (!student?.ID) {
			return json({ error: 'Student record not found' }, { status: 404 });
		}

		const actualStudentId = student.ID;
		const studentGroupId = student.ID_GROUPE as number | null;

		// Fetch presence/absence statistics
		const statsQuery = `
			SELECT 
				COUNT(DISTINCT s.id) as totalSessions,
				COUNT(DISTINCT CASE WHEN a.id IS NOT NULL THEN s.id END) as totalAbsences,
				COUNT(DISTINCT s.id) - COUNT(DISTINCT CASE WHEN a.id IS NOT NULL THEN s.id END) as presentSessions,
				ROUND(((COUNT(DISTINCT s.id) - COUNT(DISTINCT CASE WHEN a.id IS NOT NULL THEN s.id END)) / NULLIF(COUNT(DISTINCT s.id), 0) * 100), 2) as attendanceRate
			FROM SEANCE s
			INNER JOIN ETUDIANT e ON e.ID = ?
			LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID
				AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_FIN) >= a.DEBUT_ABSENCE
				AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_DEBUT) <= COALESCE(a.FIN_ABSENCE, a.DEBUT_ABSENCE)
			WHERE s.DATE_SEANCE <= NOW() AND s.ID_GROUPE = e.ID_GROUPE
		`;

		const [statsResult] = await pool.query(statsQuery, [actualStudentId]);
		const statsRow = (statsResult as unknown[])[0] as Record<string, unknown>;

		const stats = {
			presenceRate: (statsRow.attendanceRate as number) || 0,
			totalAbsences: (statsRow.totalAbsences as number) || 0,
			totalRetards: 0, // Can be extended with RETARD table query if needed
			totalCourses: (statsRow.totalSessions as number) || 0
		};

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
				return acc;
			}, new Map<number, Array<{ courseName?: string; courseCode?: string }>>());
		}

		const recentAbsences = absenceRecords.map((r) => {
			const courses = courseByAbsence.get(r.id as number) || [];
			const firstCourse = courses[0];
			return {
				id: r.id,
				type: r.type,
				absenceDate: r.absenceDate,
				status: r.status,
				courseName: firstCourse?.courseName,
				courseCode: firstCourse?.courseCode
			};
		});

		// Fetch per-subject statistics
		const subjectStatsQuery = `
			SELECT 
				c.INTITULE as courseName,
				COUNT(DISTINCT s.id) as totalSessions,
				COUNT(DISTINCT CASE WHEN a.id IS NOT NULL THEN s.id END) as absences,
				ROUND((COUNT(DISTINCT s.id) - COUNT(DISTINCT CASE WHEN a.id IS NOT NULL THEN s.id END)) / NULLIF(COUNT(DISTINCT s.id), 0) * 100, 2) as attendancePercent
			FROM SEANCE s
			INNER JOIN COURS c ON s.ID_COURS = c.id
			INNER JOIN ETUDIANT e ON e.ID = ?
			LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID
				AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_FIN) >= a.DEBUT_ABSENCE
				AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_DEBUT) <= COALESCE(a.FIN_ABSENCE, a.DEBUT_ABSENCE)
			WHERE s.ID_GROUPE = e.ID_GROUPE
			GROUP BY c.id, c.INTITULE
			ORDER BY c.INTITULE ASC
			LIMIT 3
		`;

		const [subjectRows] = await pool.query(subjectStatsQuery, [actualStudentId]);
		const subjectStats = (subjectRows as unknown[]).map((row: unknown) => {
			const r = row as Record<string, unknown>;
			return {
				courseName: r.courseName,
				percent: (r.attendancePercent as number) || 0,
				summary: `${r.absences} absences sur ${r.totalSessions}`
			};
		});

		return json({
			stats,
			recentAbsences,
			subjectStats
		});
	} catch (error) {
		return createErrorResponse(error, 'Failed to fetch statistics');
	}
};
