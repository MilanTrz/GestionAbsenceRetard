import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import {
	validateRequired,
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
			let statusValue: number;
			if (statusFilter === 'En attente') {
				statusValue = 0;
			} else if (statusFilter === 'Approuvée') {
				statusValue = 1;
			} else if (statusFilter === 'Rejetée') {
				statusValue = 2;
			} else {
				statusValue = 0;
			}
			whereParts.push('j.STATUT_VALIDATION = ?');
			whereParams.push(statusValue);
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
		const baseFrom = `FROM JUSTIFICATIF j INNER JOIN ABSENCE a ON j.ID_ABSENCE = a.id`;

		// Count query
		const countQuery = `SELECT COUNT(*) as count ${baseFrom} ${whereClause}`;
		const [countResult] = await pool.query(countQuery, whereParams);
		const countRows = countResult as { count: number }[];
		const count = countRows[0]?.count || 0;

		// Select query with pagination
		const selectQuery = `
			SELECT 
				j.id,
				j.ID_ABSENCE as absenceId,
				j.STATUT_VALIDATION as status,
				j.DATE_DEPOT as dateSubmitted,
				j.FICHIER_URL as documentUrl,
				j.COMMENTAIRE as comment,
				j.VALIDEE_PAR as validatedBy,
				j.DATE_VALIDATION as validationDate,
				a.DEBUT_ABSENCE as absenceStartDate,
				a.FIN_ABSENCE as absenceEndDate
			${baseFrom}
			${whereClause}
			ORDER BY j.DATE_DEPOT DESC
			LIMIT ?, ?
		`;
		const selectParams = [...whereParams, offset, limit];

		const [rows] = await pool.query(selectQuery, selectParams);
		const justifications = (rows as unknown[]).map((row: unknown) => {
			const r = row as Record<string, unknown>;
			const statusValue = Buffer.isBuffer(r.status) ? r.status.readUInt8(0) : (r.status as number);
			let statusStr = 'En attente';
			if (statusValue === 1) statusStr = 'Approuvée';
			else if (statusValue === 2) statusStr = 'Rejetée';
			logWithUser(
				event,
				'info',
				'Mapping justification record | ' + JSON.stringify({ record: r, statusValue, statusStr })
			);
			return {
				id: String(r.id),
				absenceId: String(r.absenceId),
				status: statusStr,
				dateSubmitted: r.dateSubmitted,
				comment: r.comment,
				rejectionReason: r.comment,
				absenceStartDate: r.absenceStartDate,
				absenceEndDate: r.absenceEndDate,
				documentUrl: r.documentUrl,
				validatedBy: r.validatedBy ?? null,
				validationDate: r.validationDate ?? null
			};
		});
		logWithUser(
			event,
			'info',
			'Fetched justifications | ' + JSON.stringify({ justifications, count, page, limit })
		);
		return createPaginatedResponse(justifications, count, page, limit);
	} catch (error) {
		logWithUser(event, 'error', 'Failed to fetch justifications | ' + JSON.stringify({ error }));
		return createErrorResponse(error, 'Failed to fetch justifications');
	}
};

export const POST: RequestHandler = async (event) => {
	const { request } = event;
	try {
		const formData = await request.formData();
		const studentIdParam = formData.get('studentId') as string;
		const absenceId = formData.get('absenceId') as string;
		const fileUrl = formData.get('fileUrl') as string | null;

		if (!studentIdParam || !absenceId) {
			logWithUser(
				event,
				'warn',
				'Missing required fields in justification submission | ' +
					JSON.stringify({ studentIdParam, absenceId })
			);
			return json({ error: 'studentId and absenceId are required' }, { status: 400 });
		}

		if (!fileUrl) {
			logWithUser(
				event,
				'warn',
				'Missing fileUrl in justification submission | ' +
					JSON.stringify({ studentIdParam, absenceId })
			);
			return json({ error: 'fileUrl is required' }, { status: 400 });
		}

		const [studentRows] = await pool.query(
			`SELECT ID
			 FROM ETUDIANT
			 WHERE ID_UTILISATEUR = ?
			 LIMIT 1`,
			[studentIdParam]
		);
		const student = (studentRows as unknown[])[0] as Record<string, unknown> | undefined;

		if (!student?.ID) {
			logWithUser(
				event,
				'warn',
				'Student record not found for justification submission | ' +
					JSON.stringify({ studentIdParam })
			);
			return json({ error: 'Student record not found' }, { status: 404 });
		}

		const actualStudentId = student.ID as number;

		// Ensure absence belongs to student
		const [absenceRows] = await pool.query(
			`SELECT id FROM ABSENCE WHERE id = ? AND ID_ETUDIANT = ? LIMIT 1`,
			[absenceId, actualStudentId]
		);
		const absence = (absenceRows as unknown[])[0] as Record<string, unknown> | undefined;
		if (!absence?.id) {
			logWithUser(
				event,
				'warn',
				'Absence record not found for justification submission | ' +
					JSON.stringify({ absenceId, actualStudentId })
			);
			return json({ error: 'Absence not found for this student' }, { status: 404 });
		}

		// Check if justification already exists for this absence
		const [existingRows] = await pool.query(
			`SELECT id FROM JUSTIFICATIF WHERE ID_ABSENCE = ? LIMIT 1`,
			[absenceId]
		);
		if ((existingRows as unknown[]).length > 0) {
			logWithUser(
				event,
				'warn',
				'Justification already exists for this absence | ' + JSON.stringify({ absenceId })
			);
			return json({ error: 'Justification already exists for this absence' }, { status: 409 });
		}

		const currentDate = new Date().toISOString().split('T')[0];

		await pool.query(
			`INSERT INTO JUSTIFICATIF (ID_ABSENCE, FICHIER_URL, DATE_DEPOT, STATUT_VALIDATION)
			 VALUES (?, ?, ?, ?)`,
			[absenceId, fileUrl, currentDate, 0]
		);
		logWithUser(
			event,
			'info',
			'Justification submitted successfully | ' +
				JSON.stringify({ absenceId, studentId: actualStudentId })
		);
		return json(
			{
				success: true,
				absenceId,
				message: 'Justification submitted successfully',
				justification: {
					absenceId,
					status: 'En attente',
					dateSubmitted: currentDate,
					documentUrl: fileUrl
				}
			},
			{ status: 201 }
		);
	} catch (error) {
		logWithUser(event, 'error', 'Failed to submit justification | ' + JSON.stringify({ error }));
		return createErrorResponse(error, 'Failed to submit justification');
	}
};
