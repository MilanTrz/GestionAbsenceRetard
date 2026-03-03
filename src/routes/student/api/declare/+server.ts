import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import { type ResultSetHeader, type RowDataPacket } from 'mysql2';
import { logWithUser } from '$lib/server/logger';

export const POST: RequestHandler = async (event) => {
	const { request } = event;
	try {
		// Get form data
		const formData = await request.formData();
		const studentIdParam = formData.get('studentId') as string;

		if (!studentIdParam) {
			return json({ error: 'studentId is required' }, { status: 400 });
		}

		const [studentRows] = await pool.query<RowDataPacket[]>(
			'SELECT ID, ID_GROUPE FROM ETUDIANT WHERE ID_UTILISATEUR = ?',
			[studentIdParam]
		);

		if (studentRows.length === 0) {
			return json({ error: 'Student record not found' }, { status: 404 });
		}

		const studentId = studentRows[0].ID;

		// Parse form data
		const startAt = formData.get('startAt') as string;
		const endAt = (formData.get('endAt') as string) || startAt;
		const motif = formData.get('motif') as string;
		const fileUrl = (formData.get('fileUrl') as string) || null;

		// Validate required fields
		if (!startAt || !motif) {
			return json({ error: 'startAt and motif are required' }, { status: 400 });
		}

		// Convert ISO datetime to MySQL datetime format (YYYY-MM-DD HH:MM:SS)
		const toMySQLDatetime = (isoString: string) => {
			return isoString.replace('T', ' ').replace(/\.\d{3}Z$/, '');
		};

		const startAtMySQL = toMySQLDatetime(startAt);
		const endAtMySQL = toMySQLDatetime(endAt);
		const currentDate = new Date().toISOString().split('T')[0];

		const justifiee = 0;

		// Insert absence record
		const [insertResult] = await pool.query<ResultSetHeader>(
			`INSERT INTO ABSENCE (ID_ETUDIANT, DEBUT_ABSENCE, FIN_ABSENCE, JUSTIFIEE, DATE_SAISIE, SAISIE_PAR, MOTIF)
			 VALUES (?, ?, ?, ?, ?, ?, ?)`,
			[studentId, startAtMySQL, endAtMySQL, justifiee, currentDate, studentIdParam, motif]
		);

		const absenceId = insertResult.insertId;

		// Handle file attachment if provided
		if (fileUrl) {
			await pool.query(
				`INSERT INTO JUSTIFICATIF (ID_ABSENCE, FICHIER_URL, DATE_DEPOT, STATUT_VALIDATION, COMMENTAIRE)
				 VALUES (?, ?, ?, ?, ?)`,
				[absenceId, fileUrl, currentDate, 0, null]
			);
		}
		logWithUser(event, 'info', 'Absence declared successfully');
		return json(
			{
				success: true,
				absenceId,
				message: 'Absence declared successfully',
				declared: {
					id: absenceId,
					type: 'Absence',
					startDate: startAt,
					endDate: endAt,
					motif,
					status: 'En attente'
				}
			},
			{ status: 201 }
		);
	} catch (error) {
		logWithUser(event, 'error', 'Failed to declare absence | ' + JSON.stringify({ error }));
		const message = error instanceof Error ? error.message : String(error);
		console.error('API Error in /student/api/declare:', message);
		return json({ error: `Failed to declare absence. ${message}` }, { status: 500 });
	}
};
