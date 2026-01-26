import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import { validateRequired, parsePagination, createPaginatedResponse, createErrorResponse } from '$lib/server/api-helpers';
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

		const statusFilter = url.searchParams.get('status');
		const periodFilter = url.searchParams.get('period');
		const { page, limit, offset } = parsePagination(url);

		// Build WHERE clause
		const whereParts: string[] = ['a.ID_ETUDIANT = ?'];
		const whereParams: (string | number)[] = [actualStudentId];

		if (statusFilter && statusFilter !== 'all') {
			whereParts.push('j.STATUT_VALIDATION = ?');
			whereParams.push(statusFilter);
		}

		if (periodFilter && periodFilter !== 'all') {
			// Map period labels to days
			const periodDays: Record<string, number> = {
				week: 7,
				month: 30,
				semester: 180,
				year: 365
			};
			const days = periodDays[periodFilter] || 30;
			whereParts.push('a.DATE_SAISIE >= DATE_SUB(NOW(), INTERVAL ? DAY)');
			whereParams.push(days);
		}

		const whereClause = `WHERE ${whereParts.join(' AND ')}`;
		const baseFrom = `FROM JUSTIFICATIF j INNER JOIN ABSENCE a ON j.ID_ABSENCE = a.id INNER JOIN SEANCE s ON a.ID_SEANCE = s.id INNER JOIN COURS c ON s.ID_COURS = c.id`;

		// Count query
		const countQuery = `SELECT COUNT(*) as count ${baseFrom} ${whereClause}`;
		const [countResult] = await pool.query(countQuery, whereParams);
		const countRows = countResult as { count: number }[];
		const count = countRows[0]?.count || 0;

		// Select query with pagination
		const selectQuery = `
			SELECT 
				j.id,
				a.TYPE_ABSENCE as type,
				j.STATUT_VALIDATION as status,
				j.DATE_DEPOT as dateSubmitted,
				j.COMMENTAIRE as rejectionReason,
				c.INTITULE as courseName,
				s.DATE_SEANCE as absenceDate
			${baseFrom}
			${whereClause}
			ORDER BY j.DATE_DEPOT DESC
			LIMIT ?, ?
		`;
		const selectParams = [...whereParams, offset, limit];

		const [rows] = await pool.query(selectQuery, selectParams);
		const justifications = (rows as unknown[]).map((row: unknown) => {
			const r = row as Record<string, unknown>;
			return {
				id: r.id,
				type: r.type,
				status: r.status,
				dateSubmitted: r.dateSubmitted,
				rejectionReason: r.rejectionReason,
				courseName: r.courseName,
				absenceDate: r.absenceDate
			};
		});

		return createPaginatedResponse(justifications, count, page, limit);
	} catch (error) {
		return createErrorResponse(error, 'Failed to fetch justifications');
	}
};
