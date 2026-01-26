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

		// Apply type filter
		if (typeFilter && typeFilter !== 'all') {
			absenceWhereParts.push('a.TYPE_ABSENCE = ?');
			absenceWhereParams.push(typeFilter);
		}

		// Apply status filter
		if (statusFilter && statusFilter !== 'all') {
			if (statusFilter === 'without') {
				absenceWhereParts.push('j.id IS NULL');
			} else if (statusFilter === 'En attente') {
				absenceWhereParts.push('j.STATUT_VALIDATION = ?');
				absenceWhereParams.push('En attente');
			} else if (statusFilter === 'Justifiée') {
				absenceWhereParts.push('j.STATUT_VALIDATION = ?');
				absenceWhereParams.push('Approuvée');
			} else if (statusFilter === 'Injustifiée') {
				absenceWhereParts.push('j.STATUT_VALIDATION = ?');
				absenceWhereParams.push('Rejetée');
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

		// Apply type filter for RETARD
		if (typeFilter && typeFilter !== 'all' && typeFilter !== 'Absence') {
			retardWhereParts.push('\'Retard\' = ?');
			retardWhereParams.push(typeFilter);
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

		// Count query: count both ABSENCE and RETARD
		const countQuery = `
			(SELECT COUNT(*) as count ${absenceFrom} ${absenceWhereClause})
			UNION ALL
			(SELECT COUNT(*) as count ${retardFrom} ${retardWhereClause})
		`;
		const countParams = [...absenceWhereParams, ...retardWhereParams];
		const [countResults] = await pool.query(`SELECT SUM(count) as total FROM (${countQuery}) as counts`, countParams);
		const countRows = countResults as { total: number }[];
		const count = countRows[0]?.total || 0;

		// Select query with UNION: combine ABSENCE and RETARD
		const selectQuery = `
			(SELECT 
				a.id, 
				a.TYPE_ABSENCE as type, 
				a.DATE_SAISIE as dateRecorded, 
				a.MOTIF as reason, 
				COALESCE(j.STATUT_VALIDATION, 'Sans justification') as justificationStatus, 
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
				'Sans justification' as justificationStatus, 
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
		const selectParams = [...absenceWhereParams, ...retardWhereParams, offset, limit];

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
