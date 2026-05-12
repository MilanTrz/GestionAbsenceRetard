import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import type { LackRecord } from '$lib/types/absences';
import {
	validateRequired,
	toSqlDate,
	parsePagination,
	createPaginatedResponse,
	createErrorResponse
} from '$lib/server/api-helpers';
import { json } from '@sveltejs/kit';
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
			return json({ error: 'Student record not found' }, { status: 404 });
		}

		const actualStudentId = student.ID as number;
		const studentGroupId = student.ID_GROUPE as number | null;

		const typeFilter = url.searchParams.get('type');
		const statusFilter = url.searchParams.get('status');
		const startDate = toSqlDate(url.searchParams.get('startDate'));
		const endDate = toSqlDate(url.searchParams.get('endDate'));
		const { page, limit, offset } = parsePagination(url);

		// Build WHERE parts for ABSENCE query (now based on period, not seance)
		const absenceWhereParts: string[] = ['a.ID_ETUDIANT = ?'];
		const absenceWhereParams: (string | number)[] = [actualStudentId];

		if (statusFilter && statusFilter !== 'all') {
			if (statusFilter === 'without') {
				absenceWhereParts.push('j.id IS NULL');
			} else if (statusFilter === 'En attente') {
				absenceWhereParts.push('j.STATUT_VALIDATION = ? AND j.STATUT_VALIDATION IS NOT NULL');
				absenceWhereParams.push('En attente');
			} else if (statusFilter === 'Justifiée') {
				absenceWhereParts.push('a.JUSTIFIEE = 1');
			} else if (statusFilter === 'Injustifiée') {
				absenceWhereParts.push('a.JUSTIFIEE = 0');
			}
		}

		// Period filter: keep absences that overlap the requested window
		if (startDate) {
			absenceWhereParts.push('DATE(a.FIN_ABSENCE) >= ?');
			absenceWhereParams.push(startDate);
		}
		if (endDate) {
			absenceWhereParts.push('DATE(a.DEBUT_ABSENCE) <= ?');
			absenceWhereParams.push(endDate);
		}

		const absenceWhereClause = `WHERE ${absenceWhereParts.join(' AND ')}`;

		// Build WHERE parts for RETARD query
		const retardWhereParts: string[] = ['r.ID_ETUDIANT = ?'];
		const retardWhereParams: (string | number)[] = [actualStudentId];

		if (startDate) {
			retardWhereParts.push('DATE(s.DATE_SEANCE) >= ?');
			retardWhereParams.push(startDate);
		}
		if (endDate) {
			retardWhereParts.push('DATE(s.DATE_SEANCE) <= ?');
			retardWhereParams.push(endDate);
		}

		const retardWhereClause = `WHERE ${retardWhereParts.join(' AND ')}`;
		const retardFrom = `FROM RETARD r INNER JOIN SEANCE s ON r.ID_SEANCE = s.id INNER JOIN COURS c ON s.ID_COURS = c.id`;

		// Determine which tables to query based on type filter
		let countQuery: string;
		let countParams: (string | number)[];
		let selectQuery: string;
		let selectParams: (string | number)[];

		const onlyAbsences = statusFilter && statusFilter !== 'all';

		if (typeFilter === 'Absence' || onlyAbsences) {
			countQuery = `SELECT COUNT(*) as total FROM ABSENCE a LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE ${absenceWhereClause}`;
			countParams = absenceWhereParams;
			selectQuery = `
				SELECT 
					a.id,
					'Absence' as type,
					a.DATE_SAISIE as dateRecorded,
					a.MOTIF as reason,
					a.JUSTIFIEE as isJustified,
					CASE 
						WHEN a.JUSTIFIEE = 1 THEN 'Justifiée'
						WHEN j.STATUT_VALIDATION = 'En attente' THEN 'En attente'
						ELSE 'Injustifiée'
					END as justificationStatus,
					IF(j.ID IS NOT NULL, 1, 0) as hasJustification,
					a.DEBUT_ABSENCE as absenceDate,
					a.FIN_ABSENCE as absenceEndDate,
					j.FICHIER_URL as documentUrl
				FROM ABSENCE a
				LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE
				${absenceWhereClause}
				ORDER BY a.DEBUT_ABSENCE DESC
				LIMIT ?, ?
			`;
			selectParams = [...absenceWhereParams, offset, limit];
		} else if (typeFilter === 'Retard') {
			countQuery = `SELECT COUNT(*) as total ${retardFrom} ${retardWhereClause}`;
			countParams = retardWhereParams;
			selectQuery = `
				SELECT 
					r.id,
					'Retard' as type,
					r.DATE_SAISIE as dateRecorded,
					r.MOTIF as reason,
					0 as isJustified,
					'Injustifiée' as justificationStatus,
					0 as hasJustification,
					CONCAT(s.DATE_SEANCE, ' ', s.HEURE_DEBUT) as absenceDate,
					null as absenceEndDate,
					c.INTITULE as courseName,
					c.CODE_COURS as courseCode
				${retardFrom}
				${retardWhereClause}
				ORDER BY absenceDate DESC
				LIMIT ?, ?
			`;
			selectParams = [...retardWhereParams, offset, limit];
		} else {
			countQuery = `
				SELECT SUM(count) as total FROM (
					(SELECT COUNT(*) as count FROM ABSENCE a LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE ${absenceWhereClause})
					UNION ALL
					(SELECT COUNT(*) as count ${retardFrom} ${retardWhereClause})
				) as counts
			`;
			countParams = [...absenceWhereParams, ...retardWhereParams];
			selectQuery = `
				(SELECT 
					a.id,
					'Absence' as type,
					a.DATE_SAISIE as dateRecorded,
					a.MOTIF as reason,
					a.JUSTIFIEE as isJustified,
					CASE 
						WHEN a.JUSTIFIEE = 1 THEN 'Justifiée'
						WHEN j.STATUT_VALIDATION = 'En attente' THEN 'En attente'
						ELSE 'Injustifiée'
					END as justificationStatus,
					IF(j.ID IS NOT NULL, 1, 0) as hasJustification,
					a.DEBUT_ABSENCE as absenceDate,
					a.FIN_ABSENCE as absenceEndDate,
					null as courseName,
					null as courseCode,
					j.FICHIER_URL as documentUrl
				FROM ABSENCE a
				LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE
				${absenceWhereClause})
				UNION ALL
				(SELECT 
					r.id,
					'Retard' as type,
					r.DATE_SAISIE as dateRecorded,
					r.MOTIF as reason,
					0 as isJustified,
					'Injustifiée' as justificationStatus,
					0 as hasJustification,
				CONCAT(s.DATE_SEANCE, ' ', s.HEURE_DEBUT) as absenceDate,
					null as absenceEndDate,
					c.INTITULE as courseName,
					c.CODE_COURS as courseCode,
					null as documentUrl
				${retardFrom}
				${retardWhereClause})
				ORDER BY absenceDate DESC
				LIMIT ?, ?
			`;
			selectParams = [...absenceWhereParams, ...retardWhereParams, offset, limit];
		}

		const [countResults] = await pool.query(countQuery, countParams);
		const countRows = countResults as { total: number }[];
		const count = countRows[0]?.total || 0;

		const [rows] = await pool.query(selectQuery, selectParams);
		const mappedRows = rows as Record<string, unknown>[];

		// Fetch impacted courses for the absences that appear in the page
		const absenceIds = mappedRows.filter((r) => r.type === 'Absence').map((r) => r.id as number);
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

		if (absenceIds.length > 0 && studentGroupId) {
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

			const [courseRows] = await pool.query(courseQuery, [absenceIds]);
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

		const absences = mappedRows.map((row: Record<string, unknown>) => {
			const courses = row.type === 'Absence' ? courseByAbsence.get(row.id as number) || [] : [];
			return {
				id: String(row.id),
				type: row.type,
				dateRecorded: row.dateRecorded,
				reason: row.reason,
				isJustified: row.isJustified === 1,
				justificationStatus: row.justificationStatus,
				hasJustification: row.hasJustification === 1,
				lackDate: row.absenceDate,
				lackEndDate: row.absenceEndDate ? (row.absenceEndDate as string) : undefined,
				courseName: row.type === 'Retard' ? row.courseName : undefined,
				courseCode: row.type === 'Retard' ? row.courseCode : undefined,
				courses: row.type === 'Absence' ? courses : undefined,
				hasEvaluationImpact: courses.some((c) => c.isEvaluation === true),
				documentUrl:
					row.type === 'Absence' && row.hasJustification === 1 && row.documentUrl
						? row.documentUrl
						: undefined
			};
		}) as LackRecord[];
		logWithUser(
			event,
			'info',
			'Fetched absences | ' + JSON.stringify({ absences, count, page, limit })
		);
		return createPaginatedResponse(absences, count, page, limit);
	} catch (error) {
		logWithUser(event, 'error', 'Failed to fetch absences | ' + JSON.stringify({ error }));
		return createErrorResponse(error, 'Failed to fetch absences');
	}
};
