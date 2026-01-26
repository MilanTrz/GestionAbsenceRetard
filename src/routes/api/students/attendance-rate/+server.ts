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

		// Récupérer le groupe et les statistiques
		const statsQuery = `
			SELECT 
				g.ID as groupId,
				(SELECT COUNT(DISTINCT s.id) 
				 FROM SEANCE s 
				 WHERE s.ID_GROUPE = g.ID) as totalSessions,
				(SELECT COUNT(DISTINCT a.ID_SEANCE) 
				 FROM ABSENCE a 
				 WHERE a.ID_ETUDIANT = ? AND a.TYPE_ABSENCE = 'Absence') as totalAbsences
			FROM ETUDIANT e
			INNER JOIN GROUPE g ON e.ID_GROUPE = g.ID
			WHERE e.ID = ?
		`;

		const [result] = await pool.query(statsQuery, [actualStudentId, actualStudentId]);
		const rows = result as Array<{groupId: number; totalSessions: number; totalAbsences: number}>;
		
		if (!rows || rows.length === 0 || !rows[0].groupId) {
			return json({
				attendanceRate: 0,
				attendanceRateFormatted: '0%',
				totalSessions: 0,
				totalAbsences: 0,
				presentSessions: 0
			});
		}

		const totalSessions = rows[0].totalSessions || 0;
		const totalAbsences = rows[0].totalAbsences || 0;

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
