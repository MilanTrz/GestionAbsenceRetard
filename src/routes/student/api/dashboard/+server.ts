import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import type { DashboardAbsenceRow } from '$lib/types/dashboard';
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

		// Fetch statistics: total absences, justified, unjustified
		const statsQuery = `
			SELECT 
				COUNT(DISTINCT a.id) as totalAbsences,
				COALESCE(SUM(CASE WHEN a.JUSTIFIEE = 0 THEN 1 ELSE 0 END), 0) as unjustified,
				COALESCE(SUM(CASE WHEN a.JUSTIFIEE = 1 THEN 1 ELSE 0 END), 0) as justified,
				COALESCE(SUM(CASE WHEN j.STATUT_VALIDATION = 'En attente' THEN 1 ELSE 0 END), 0) as pending
			FROM ABSENCE a
			LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE
			WHERE a.ID_ETUDIANT = ?
		`;

		const [statsResult] = await pool.query(statsQuery, [actualStudentId]);
		const statsRows = statsResult as {
			totalAbsences: number;
			unjustified: number;
			justified: number;
			pending: number;
		}[];
		const stats = statsRows[0] || { totalAbsences: 0, unjustified: 0, justified: 0, pending: 0 };

		// Fetch recent absence history (last 5)
		const historyQuery = `
			SELECT 
				a.id,
				'Absence' as type,
				a.DATE_SAISIE as dateRecorded,
				CASE 
					WHEN a.JUSTIFIEE = 1 THEN 'Justifiée'
					WHEN j.STATUT_VALIDATION = 'En attente' THEN 'En attente'
					ELSE 'Injustifiée'
				END as justificationStatus,
				s.DATE_SEANCE as absenceDate,
				s.HEURE_DEBUT as heureDebut,
				s.HEURE_FIN as heureFin,
				c.INTITULE as courseName,
				c.CODE_COURS as courseCode
			FROM ABSENCE a
			INNER JOIN SEANCE s ON a.ID_SEANCE = s.id
			INNER JOIN COURS c ON s.ID_COURS = c.id
			LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE
			WHERE a.ID_ETUDIANT = ?
			ORDER BY s.DATE_SEANCE DESC
			LIMIT 5
		`;

		const [historyRows] = await pool.query(historyQuery, [actualStudentId]);

		// Fetch alerts: unjustified absences
		const alertsQuery = `
			SELECT 
				a.id,
				'Absence' as type,
				s.DATE_SEANCE as absenceDate,
				s.HEURE_DEBUT as heureDebut,
				s.HEURE_FIN as heureFin,
				c.INTITULE as courseName,
				a.MOTIF as reason
			FROM ABSENCE a
			INNER JOIN SEANCE s ON a.ID_SEANCE = s.id
			INNER JOIN COURS c ON s.ID_COURS = c.id
			WHERE a.ID_ETUDIANT = ? AND a.JUSTIFIEE = 0
			ORDER BY s.DATE_SEANCE DESC
			LIMIT 3
		`;

		const [alertRows] = await pool.query(alertsQuery, [actualStudentId]);

		// Format response
		const absenceHistory = (historyRows as unknown[]).map((row: unknown) => {
			const r = row as Record<string, unknown>;
			return {
				id: r.id,
				type: r.type,
				dateRecorded: r.dateRecorded,
				justificationStatus: r.justificationStatus,
				absenceDate: r.absenceDate,
				courseName: r.courseName,
				courseCode: r.courseCode
			};
		}) as DashboardAbsenceRow[];

		const alerts = (alertRows as unknown[]).map((row: unknown) => {
			const r = row as Record<string, unknown>;
			return {
				id: r.id,
				type: r.type,
				message: `${r.type} - ${r.courseName} du ${new Date(r.absenceDate as string).toLocaleDateString('fr-FR')}`
			};
		});

		return json({
			stats,
			absenceHistory,
			alerts
		});
	} catch (error) {
		return createErrorResponse(error, 'Failed to fetch dashboard data');
	}
};
