import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import type { AbsenceRecord } from '$lib/types/absences';
import { validateRequired, toSqlDate, parsePagination, createPaginatedResponse, createErrorResponse } from '$lib/server/api-helpers';
import { json } from '@sveltejs/kit';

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
		
		const actualStudentId = student.ID as number;

		const typeFilter = url.searchParams.get('type');
		const statusFilter = url.searchParams.get('status');
		const startDate = toSqlDate(url.searchParams.get('startDate'));
		const endDate = toSqlDate(url.searchParams.get('endDate'));
		const { page, limit, offset } = parsePagination(url);

		// Build WHERE parts for ABSENCE query
		const absenceWhereParts: string[] = ['a.ID_ETUDIANT = ?'];
		const absenceWhereParams: (string | number)[] = [actualStudentId];

		// Apply type filter for ABSENCE (exclude if filtering for Retard only)
		if (typeFilter && typeFilter !== 'all' && typeFilter !== 'Absence') {
			// If filtering for Retard only, we don't query ABSENCE at all
			// This will be handled below
		}

		// Apply status filter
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

		// Apply date range filter
		if (startDate) {
			absenceWhereParts.push('DATE(s.DATE_SEANCE) >= ?');
			absenceWhereParams.push(startDate);
		}
		if (endDate) {
			absenceWhereParts.push('DATE(s.DATE_SEANCE) <= ?');
			absenceWhereParams.push(endDate);
		}

		const absenceWhereClause = `WHERE ${absenceWhereParts.join(' AND ')}`;
		const absenceFrom = `FROM ABSENCE a INNER JOIN SEANCE s ON a.ID_SEANCE = s.id INNER JOIN COURS c ON s.ID_COURS = c.id LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE`;

		// Build WHERE parts for RETARD query
		const retardWhereParts: string[] = ['r.ID_ETUDIANT = ?'];
		const retardWhereParams: (string | number)[] = [actualStudentId];

		// Apply type filter for RETARD (only if not filtering by Absence only)
		if (typeFilter && typeFilter !== 'all' && typeFilter !== 'Retard') {
			// If filtering for Absence only, we don't query RETARD at all
			// This will be handled below
		}

		// Apply date range filter for RETARD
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

		// If statusFilter is set (not 'all'), only query ABSENCE, not RETARD
		const onlyAbsences = statusFilter && statusFilter !== 'all';

		if (typeFilter === 'Absence' || onlyAbsences) {
			// Only query ABSENCE
			countQuery = `SELECT COUNT(*) as total FROM (SELECT COUNT(*) as count ${absenceFrom} ${absenceWhereClause}) as counts`;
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
					s.DATE_SEANCE as absenceDate, 
					s.HEURE_DEBUT as heureDebut, 
					s.HEURE_FIN as heureFin, 
					c.INTITULE as courseName, 
					c.CODE_COURS as courseCode 
				${absenceFrom} 
				${absenceWhereClause}
				ORDER BY absenceDate DESC
				LIMIT ?, ?
			`;
			selectParams = [...absenceWhereParams, offset, limit];
		} else if (typeFilter === 'Retard') {
			// Only query RETARD
			countQuery = `SELECT COUNT(*) as total FROM (SELECT COUNT(*) as count ${retardFrom} ${retardWhereClause}) as counts`;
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
					s.DATE_SEANCE as absenceDate, 
					s.HEURE_DEBUT as heureDebut, 
					s.HEURE_FIN as heureFin, 
					c.INTITULE as courseName, 
					c.CODE_COURS as courseCode 
				${retardFrom} 
				${retardWhereClause}
				ORDER BY absenceDate DESC
				LIMIT ?, ?
			`;
			selectParams = [...retardWhereParams, offset, limit];
		} else {
			// Query both ABSENCE and RETARD
			countQuery = `
				SELECT SUM(count) as total FROM (
					(SELECT COUNT(*) as count ${absenceFrom} ${absenceWhereClause})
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
					s.DATE_SEANCE as absenceDate, 
					s.HEURE_DEBUT as heureDebut, 
					s.HEURE_FIN as heureFin, 
					c.INTITULE as courseName, 
					c.CODE_COURS as courseCode 
				${absenceFrom} 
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
					s.DATE_SEANCE as absenceDate, 
					s.HEURE_DEBUT as heureDebut, 
					s.HEURE_FIN as heureFin, 
					c.INTITULE as courseName, 
					c.CODE_COURS as courseCode 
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
		const absences = (rows as unknown[]).map((row: unknown) => {
			const r = row as Record<string, unknown>;
			return {
				id: String(r.id),
				type: r.type,
				dateRecorded: r.dateRecorded,
				reason: r.reason,
				isJustified: r.isJustified === 1,
				justificationStatus: r.justificationStatus,
				hasJustification: r.hasJustification === 1,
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
