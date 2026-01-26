import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const studentId = url.searchParams.get('studentId');
		const page = Number.parseInt(url.searchParams.get('page') || '1');
		const limit = Number.parseInt(url.searchParams.get('limit') || '10');
		const offset = (page - 1) * limit;

		if (!studentId) {
			return json({ error: 'studentId is required' }, { status: 400 });
		}

		// Get the actual student ID from ETUDIANT table using ID_UTILISATEUR
		const studentQuery = `
			SELECT ID
			FROM ETUDIANT
			WHERE ID_UTILISATEUR = ?
			LIMIT 1
		`;
		const [studentRows] = await pool.query(studentQuery, [studentId]);
		const student = (studentRows as unknown[])[0] as Record<string, unknown> | undefined;
		
		if (!student?.ID) {
			return json({ error: 'Student record not found' }, { status: 404 });
		}
		
		const actualStudentId = student.ID;

		// Get total count for pagination
		const countQuery = `
			SELECT COUNT(*) as count 
			FROM RETARD r
			INNER JOIN SEANCE s ON r.ID_SEANCE = s.id
			INNER JOIN COURS c ON s.ID_COURS = c.id
			WHERE r.ID_ETUDIANT = ?
		`;
		const [countResult] = await pool.execute(countQuery, [actualStudentId]);
		const countRows = countResult as { count: number }[];
		const count = countRows[0]?.count || 0;

		// Fetch retards/delays
		const query = `
			SELECT 
				r.id,
				r.DUREE_RETARD as duration,
				s.DATE_SEANCE as delayDate,
				c.INTITULE as courseName,
				c.CODE_COURS as courseCode,
				r.DATE_SAISIE as dateRecorded
			FROM RETARD r
			INNER JOIN SEANCE s ON r.ID_SEANCE = s.id
			INNER JOIN COURS c ON s.ID_COURS = c.id
			WHERE r.ID_ETUDIANT = ?
			ORDER BY s.DATE_SEANCE DESC
			LIMIT ? OFFSET ?
		`;

		const [rows] = await pool.execute(query, [actualStudentId, limit, offset]);
		const retards = (rows as unknown[]).map((row: unknown) => {
			const r = row as Record<string, unknown>;
			return {
				id: r.id,
				duration: r.duration,
				delayDate: r.delayDate,
				courseName: r.courseName,
				courseCode: r.courseCode,
				dateRecorded: r.dateRecorded
			};
		});

		return json({
			data: retards,
			pagination: {
				total: count,
				page,
				limit,
				pages: Math.ceil(count / limit)
			}
		});
	} catch (error) {
		console.error('API Error:', error);
		return json({ error: 'Failed to fetch retards' }, { status: 500 });
	}
};
