import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from './$types';

export const GET: RequestHandler = async ({ url, ...event }) => {
	try {
		const studentId = url.searchParams.get('studentId');
		const page = parseInt(url.searchParams.get('page') || '1');
		const limit = parseInt(url.searchParams.get('limit') || '10');
		const offset = (page - 1) * limit;

		if (!studentId) {
			return json({ error: 'studentId is required' }, { status: 400 });
		}

		const countQuery = `
			SELECT COUNT(*) as count 
			FROM RETARD r
			INNER JOIN SEANCE s ON r.ID_SEANCE = s.id
			INNER JOIN COURS c ON s.ID_COURS = c.id
			WHERE r.ID_ETUDIANT = ?
		`;
		const [countResult] = await pool.execute(countQuery, [studentId]);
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

		const [rows] = await pool.execute(query, [studentId, limit, offset]);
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
		logWithUser(
			event as RequestEvent,
			'info',
			`Retards for student ID ${studentId} retrieved successfully. Total retards: ${retards.length}.`
		);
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
		logWithUser(event as RequestEvent, 'error', `Error fetching retards for student ID : ${error}`);
		console.error('API Error:', error);
		return json({ error: 'Failed to fetch retards' }, { status: 500 });
	}
};
