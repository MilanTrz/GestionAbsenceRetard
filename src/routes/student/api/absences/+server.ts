import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import type { AbsenceRecord } from '$lib/types/absences';
import {
	validateRequired,
	toSqlDate,
	parsePagination,
	createPaginatedResponse,
	createErrorResponse
} from '$lib/server/api-helpers';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const studentId = url.searchParams.get('studentId');
		const validation = validateRequired(studentId, 'studentId');
		if (!validation.valid) return validation.response;

		const typeFilter = url.searchParams.get('type');
		const statusFilter = url.searchParams.get('status');
		const startDate = toSqlDate(url.searchParams.get('startDate'));
		const endDate = toSqlDate(url.searchParams.get('endDate'));
		const { page, limit, offset } = parsePagination(url);

		// Build WHERE parts and parameter lists in order
		const whereParts: string[] = ['a.ID_ETUDIANT = ?'];
		const whereParams: (string | number)[] = [validation.value];

		// Apply type filter
		if (typeFilter && typeFilter !== 'all') {
			whereParts.push('a.TYPE_ABSENCE = ?');
			whereParams.push(typeFilter);
		}

		// Apply status filter
		if (statusFilter && statusFilter !== 'all') {
			if (statusFilter === 'without') {
				whereParts.push('j.id IS NULL');
			} else if (statusFilter === 'En attente') {
				whereParts.push('j.STATUT_VALIDATION = ?');
				whereParams.push('En attente');
			} else if (statusFilter === 'Justifiée') {
				whereParts.push('j.STATUT_VALIDATION = ?');
				whereParams.push('Approuvée');
			} else if (statusFilter === 'Injustifiée') {
				whereParts.push('j.STATUT_VALIDATION = ?');
				whereParams.push('Rejetée');
			}
		}

		// Apply date range filter (compare by DATE to handle timestamp columns safely)
		if (startDate) {
			whereParts.push('DATE(s.DATE_SEANCE) >= ?');
			whereParams.push(startDate);
		}
		if (endDate) {
			whereParts.push('DATE(s.DATE_SEANCE) <= ?');
			whereParams.push(endDate);
		}

		const whereClause = `WHERE ${whereParts.join(' AND ')}`;
		const baseFrom = `FROM ABSENCE a INNER JOIN SEANCE s ON a.ID_SEANCE = s.id INNER JOIN COURS c ON s.ID_COURS = c.id LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE`;

		// Count query
		const countQuery = `SELECT COUNT(*) as count ${baseFrom} ${whereClause}`;
		const [countResult] = await pool.query(countQuery, whereParams);
		const countRows = countResult as { count: number }[];
		const count = countRows[0]?.count || 0;

		// Select query with pagination
		const selectQuery = `SELECT a.id, a.TYPE_ABSENCE as type, a.DATE_SAISIE as dateRecorded, a.MOTIF as reason, COALESCE(j.STATUT_VALIDATION, 'Sans justification') as justificationStatus, s.DATE_SEANCE as absenceDate, s.HEURE_DEBUT as heureDebut, s.HEURE_FIN as heureFin, c.INTITULE as courseName, c.CODE_COURS as courseCode ${baseFrom} ${whereClause} ORDER BY s.DATE_SEANCE DESC LIMIT ?, ?`;
		const selectParams = [...whereParams, offset, limit];

		const [rows] = await pool.query(selectQuery, selectParams);
		const absences = (rows as unknown[]).map((row: unknown) => {
			const r = row as Record<string, unknown>;
			return {
				id: r.id,
				type: r.type,
				dateRecorded: r.dateRecorded,
				reason: r.reason,
				justificationStatus: r.justificationStatus,
				absenceDate: r.absenceDate,
				absenceEndDate: r.heureFin ? `${String(r.absenceDate)}T${(r.heureFin as string)}` : undefined,
				courseName: r.courseName,
				courseCode: r.courseCode
			};
		}) as AbsenceRecord[];

		return createPaginatedResponse(absences, count, page, limit);
	} catch (error) {
		return createErrorResponse(error, 'Failed to fetch absences');
	}
};
