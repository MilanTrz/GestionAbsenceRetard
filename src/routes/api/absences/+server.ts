import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import type { AbsenceRecord } from '$lib/types/absences';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const studentId = url.searchParams.get('studentId');
		const typeFilter = url.searchParams.get('type');
		const statusFilter = url.searchParams.get('status');
		const startDate = url.searchParams.get('startDate');
		const endDate = url.searchParams.get('endDate');
		const page = parseInt(url.searchParams.get('page') || '1', 10);
		const limit = parseInt(url.searchParams.get('limit') || '10', 10);
		const offset = (page - 1) * limit;

		if (!studentId) {
			return json({ error: 'studentId is required' }, { status: 400 });
		}

		// Base query to fetch absences/retards with justification status
		let query = `SELECT a.id, a.TYPE_ABSENCE as type, a.DATE_SAISIE as dateRecorded, a.MOTIF as reason, COALESCE(j.STATUT_VALIDATION, 'Sans justification') as justificationStatus, s.DATE_SEANCE as absenceDate, c.INTITULE as courseName, c.CODE_COURS as courseCode FROM ABSENCE a INNER JOIN SEANCE s ON a.ID_SEANCE = s.id INNER JOIN COURS c ON s.ID_COURS = c.id LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE WHERE a.ID_ETUDIANT = ?`;

		const params: (string | number | Date)[] = [studentId];

		// Apply type filter
		if (typeFilter && typeFilter !== 'all') {
			query += ` AND a.TYPE_ABSENCE = ?`;
			params.push(typeFilter);
		}

		// Apply status filter
		if (statusFilter && statusFilter !== 'all') {
			if (statusFilter === 'without') {
				query += ` AND j.id IS NULL`;
			} else if (statusFilter === 'En attente') {
				query += ` AND j.STATUT_VALIDATION = 'En attente'`;
			} else if (statusFilter === 'Justifiée') {
				query += ` AND j.STATUT_VALIDATION = 'Approuvée'`;
			} else if (statusFilter === 'Injustifiée') {
				query += ` AND j.STATUT_VALIDATION = 'Rejetée'`;
			}
		}

		// Apply date range filter
		if (startDate) {
			query += ` AND s.DATE_SEANCE >= ?`;
			params.push(new Date(startDate));
		}
		if (endDate) {
			query += ` AND s.DATE_SEANCE <= ?`;
			params.push(new Date(endDate));
		}

		// Get total count for pagination (before adding ORDER BY)
		const countQuery =
			`SELECT COUNT(*) as count FROM ABSENCE a INNER JOIN SEANCE s ON a.ID_SEANCE = s.id INNER JOIN COURS c ON s.ID_COURS = c.id LEFT JOIN JUSTIFICATIF j ON a.id = j.ID_ABSENCE WHERE a.ID_ETUDIANT = ?` +
			query.substring(query.indexOf(' AND ') >= 0 ? query.indexOf(' AND ') : query.length);
		const [countResult] = await pool.execute(countQuery, params);
		const countRows = countResult as { count: number }[];
		const count = countRows[0]?.count || 0;

		// Add limit and offset
		query += ` ORDER BY s.DATE_SEANCE DESC LIMIT ? OFFSET ?`;
		params.push(limit, offset);

		const [rows] = await pool.execute(query, params);
		const absences = (rows as unknown[]).map((row: unknown) => {
			const r = row as Record<string, unknown>;
			return {
				id: r.id,
				type: r.type,
				dateRecorded: r.dateRecorded,
				reason: r.reason,
				justificationStatus: r.justificationStatus,
				absenceDate: r.absenceDate,
				courseName: r.courseName,
				courseCode: r.courseCode
			};
		}) as AbsenceRecord[];

		return json({
			data: absences,
			pagination: {
				total: count,
				page,
				limit,
				pages: Math.ceil(count / limit)
			}
		});
	} catch (error) {
		console.error('API Error:', error);
		return json({ error: 'Failed to fetch absences' }, { status: 500 });
	}
};
