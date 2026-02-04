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

		let semesterWhereClause = '';
		const semesterParams: (string | number)[] = [];

		const semesterId = url.searchParams.get('semesterId');
		const semesterYear = url.searchParams.get('semesterYear');
		const semesterNum = url.searchParams.get('semesterNum');

		if (semesterId && semesterYear && semesterNum) {
			const year = Number.parseInt(semesterYear);
			const semNum = Number.parseInt(semesterNum);

			if (!Number.isNaN(year) && !Number.isNaN(semNum)) {
				const currentDate = new Date();
				const currentYear = currentDate.getFullYear();
				const currentMonth = currentDate.getMonth() + 1;
				const currentAcademicYear = currentMonth >= 9 ? currentYear : currentYear - 1;

				const isOdd = semNum % 2 === 1;

				if (isOdd) {
					semesterWhereClause = `AND DATE(a.DEBUT_ABSENCE) >= ? AND DATE(a.DEBUT_ABSENCE) < ?`;
					semesterParams.push(`${currentAcademicYear}-09-01`, `${currentAcademicYear + 1}-02-01`);
				} else {
					semesterWhereClause = `AND DATE(a.DEBUT_ABSENCE) >= ? AND DATE(a.DEBUT_ABSENCE) < ?`;
					semesterParams.push(
						`${currentAcademicYear + 1}-02-01`,
						`${currentAcademicYear + 1}-09-01`
					);
				}
			}
		}

		const statsQuery = `
			SELECT 
				COUNT(*) as totalAbsences,
				COALESCE(SUM(CASE WHEN a.JUSTIFIEE = 0 THEN 1 ELSE 0 END), 0) as unjustified,
				COALESCE(SUM(CASE WHEN a.JUSTIFIEE = 1 THEN 1 ELSE 0 END), 0) as justified,
				COALESCE(SUM(CASE WHEN j.STATUT_VALIDATION = 'En attente' THEN 1 ELSE 0 END), 0) as pending
			FROM ABSENCE a
			LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE
			WHERE a.ID_ETUDIANT = ?
			${semesterWhereClause}
		`;

		const [statsResult] = await pool.query(statsQuery, [actualStudentId, ...semesterParams]);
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
				a.DEBUT_ABSENCE as absenceDate,
				a.FIN_ABSENCE as absenceEndDate
			FROM ABSENCE a
			LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE
			WHERE a.ID_ETUDIANT = ?
			${semesterWhereClause}
			ORDER BY a.DEBUT_ABSENCE DESC
			LIMIT 5
		`;

		const [historyRows] = await pool.query(historyQuery, [actualStudentId, ...semesterParams]);

		// Fetch alerts: unjustified absences
		const alertsQuery = `
			SELECT 
				a.id,
				'Absence' as type,
				a.DEBUT_ABSENCE as absenceDate,
				a.FIN_ABSENCE as absenceEndDate,
				a.MOTIF as reason
			FROM ABSENCE a
			WHERE a.ID_ETUDIANT = ? AND a.JUSTIFIEE = 0
			${semesterWhereClause}
			ORDER BY a.DEBUT_ABSENCE DESC
			LIMIT 3
		`;

		const [alertRows] = await pool.query(alertsQuery, [actualStudentId, ...semesterParams]);

		const historyRecords = historyRows as Record<string, unknown>[];
		const alertRecords = alertRows as Record<string, unknown>[];
		const allAbsenceIds = [
			...historyRecords.map((r) => r.id as number),
			...alertRecords.map((r) => r.id as number)
		];

		let courseByAbsence = new Map<
			number,
			Array<{
				seanceId?: number;
				courseName?: string;
				courseCode?: string;
				isEvaluation?: boolean;
				startDateTime?: string;
				endDateTime?: string;
			}>
		>();

		if (allAbsenceIds.length > 0 && studentGroupId) {
			const courseQuery = `
				SELECT 
					a.id as absenceId,
					s.id as seanceId,
					c.INTITULE as courseName,
					s.EST_EVALUATION as isEvaluation,
					CONCAT(s.DATE_SEANCE, ' ', s.HEURE_DEBUT) as startDateTime,
					CONCAT(s.DATE_SEANCE, ' ', s.HEURE_FIN) as endDateTime
				FROM ABSENCE a
				INNER JOIN ETUDIANT e ON e.ID = a.ID_ETUDIANT
				INNER JOIN SEANCE s ON s.ID_GROUPE = e.ID_GROUPE
				INNER JOIN COURS c ON c.id = s.ID_COURS
				WHERE a.id IN (?)
					AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_FIN) > a.DEBUT_ABSENCE
					AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_DEBUT) < a.FIN_ABSENCE
			`;
			const [courseRows] = await pool.query(courseQuery, [allAbsenceIds]);
			const courses = courseRows as Record<string, unknown>[];
			courseByAbsence = courses.reduce((acc, row) => {
				const absenceId = row.absenceId as number;
				const current = acc.get(absenceId) || [];
				current.push({
					seanceId: row.seanceId as number,
					courseName: row.courseName as string | undefined,
					isEvaluation: Boolean(row.isEvaluation),
					startDateTime: row.startDateTime as string | undefined,
					endDateTime: row.endDateTime as string | undefined
				});
				acc.set(absenceId, current);
				return acc;
			}, new Map<number, Array<{ seanceId?: number; courseName?: string; isEvaluation?: boolean; startDateTime?: string; endDateTime?: string }>>());
		}

		// Format response
		const absenceHistory = historyRecords.map((row) => {
			const courses = courseByAbsence.get(row.id as number) || [];
			const firstCourse = courses[0];
			return {
				id: row.id,
				type: row.type,
				dateRecorded: row.dateRecorded,
				justificationStatus: row.justificationStatus,
				absenceDate: row.absenceDate,
				absenceEndDate: row.absenceEndDate,
				courseName: firstCourse?.courseName,
				courseCode: firstCourse?.courseCode,
				courses,
				hasEvaluationImpact: courses.some((c) => c.isEvaluation === true)
			};
		}) as DashboardAbsenceRow[];

		const alerts = alertRecords.map((row) => {
			const courses = courseByAbsence.get(row.id as number) || [];
			const firstCourse = courses[0];
			const courseLabel =
				firstCourse?.courseName || (courses.length > 1 ? `${courses.length} cours` : 'Cours');
			const formattedDate = row.absenceDate
				? new Date(row.absenceDate as string).toLocaleDateString('fr-FR')
				: '';
			return {
				id: row.id,
				type: row.type,
				message: `${row.type} - ${courseLabel} du ${formattedDate}`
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
