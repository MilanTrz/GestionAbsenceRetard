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
			return json({
				attendanceRate: 0,
				attendanceRateFormatted: '0%',
				totalSessions: 0,
				totalAbsences: 0,
				presentSessions: 0
			});
		}

		const actualStudentId = student.ID as number;

		// Récupérer le groupe et calculer les statistiques en fonction des nouvelles périodes d'absence
		const statsQuery = `
			SELECT 
				COUNT(DISTINCT s.id) as totalSessions,
				COUNT(DISTINCT CASE WHEN a.id IS NOT NULL THEN s.id END) as missedSessions
			FROM SEANCE s
			INNER JOIN ETUDIANT e ON e.ID = ?
			LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID
				AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_FIN) >= a.DEBUT_ABSENCE
				AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_DEBUT) <= COALESCE(a.FIN_ABSENCE, a.DEBUT_ABSENCE)
			WHERE s.ID_GROUPE = e.ID_GROUPE
		`;

		const [result] = await pool.query(statsQuery, [actualStudentId]);
		const rows = result as Array<{ totalSessions: number; missedSessions: number }>;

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
		const totalAbsences = rows[0].missedSessions || 0;

		// Calculer le taux de présence
		let attendanceRate = 0;
		if (totalSessions > 0) {
			const presentSessions = totalSessions - totalAbsences;
			attendanceRate = Math.round((presentSessions / totalSessions) * 100);
		}
		return json({
			attendanceRate: attendanceRate,
			attendanceRateFormatted: `${attendanceRate}%`,
			totalSessions,
			totalAbsences,
			presentSessions: totalSessions - totalAbsences
		});
	} catch (error) {
		return createErrorResponse(error, 'Error fetching attendance rate');
	}
};
