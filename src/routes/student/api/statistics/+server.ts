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
			SELECT ID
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

		// Fetch presence/absence statistics
		const statsQuery = `
			SELECT 
				COUNT(DISTINCT s.id) as totalSessions,
				COUNT(DISTINCT a.id) as totalAbsences,
				COUNT(DISTINCT s.id) - COUNT(DISTINCT a.id) as presentSessions,
				ROUND(((COUNT(DISTINCT s.id) - COUNT(DISTINCT a.id)) / COUNT(DISTINCT s.id) * 100), 2) as attendanceRate
			FROM SEANCE s
			LEFT JOIN ABSENCE a ON s.id = a.ID_SEANCE AND a.ID_ETUDIANT = ?
			WHERE s.DATE_SEANCE <= NOW()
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
				s.DATE_SEANCE as absenceDate,
				c.INTITULE as courseName,
				CASE 
					WHEN a.JUSTIFIEE = 1 THEN 'Justifiée'
					WHEN j.STATUT_VALIDATION = 'En attente' THEN 'En attente'
					ELSE 'Injustifiée'
				END as status
			FROM ABSENCE a
			INNER JOIN SEANCE s ON a.ID_SEANCE = s.id
			INNER JOIN COURS c ON s.ID_COURS = c.id
			LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE
			WHERE a.ID_ETUDIANT = ?
			ORDER BY s.DATE_SEANCE DESC
			LIMIT 3
		`;

		const [absenceRows] = await pool.query(absencesQuery, [actualStudentId]);
		const recentAbsences = (absenceRows as unknown[]).map((row: unknown) => {
			const r = row as Record<string, unknown>;
			return {
				id: r.id,
				type: r.type,
				absenceDate: r.absenceDate,
				courseName: r.courseName,
				status: r.status
			};
		});

		// Fetch per-subject statistics
		const subjectStatsQuery = `
			SELECT 
				c.INTITULE as courseName,
				COUNT(DISTINCT s.id) as totalSessions,
				COUNT(DISTINCT a.id) as absences,
				ROUND((COUNT(DISTINCT s.id) - COUNT(DISTINCT a.id)) / COUNT(DISTINCT s.id) * 100, 2) as attendancePercent
			FROM SEANCE s
			INNER JOIN COURS c ON s.ID_COURS = c.id
			LEFT JOIN ABSENCE a ON s.id = a.ID_SEANCE AND a.ID_ETUDIANT = ?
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
