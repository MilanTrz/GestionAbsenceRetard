import { json } from '@sveltejs/kit';
import type { RequestHandler } from '@sveltejs/kit';
import pool from '$lib/server/db';
import { type ResultSetHeader, type RowDataPacket } from 'mysql2';

export const POST: RequestHandler = async ({ request }) => {
	try {
		// Get form data
		const formData = await request.formData();
		const studentIdParam = formData.get('studentId') as string;

		if (!studentIdParam) {
			return json({ error: 'studentId is required' }, { status: 400 });
		}

		// Get the actual student ID from ETUDIANT table using ID_UTILISATEUR
		const [studentRows] = await pool.query<RowDataPacket[]>(
			'SELECT ID, ID_GROUPE FROM ETUDIANT WHERE ID_UTILISATEUR = ?',
			[studentIdParam]
		);

		if (studentRows.length === 0) {
			return json({ error: 'Student record not found' }, { status: 404 });
		}

		const studentId = studentRows[0].ID;
		const groupId = studentRows[0].ID_GROUPE;

		// Parse form data
		const startAt = formData.get('startAt') as string;
		const motif = formData.get('motif') as string;
		const description = formData.get('description') as string;
		const attachment = formData.get('attachment') as File;

		// Validate required fields
		if (!startAt || !motif) {
			return json({ error: 'startAt and motif are required' }, { status: 400 });
		}

		// Parse the ISO date to get YYYY-MM-DD format
		const startDate = new Date(startAt).toISOString().split('T')[0];

		// Find seance for this student's group on this date
		const [seanceRows] = await pool.query<RowDataPacket[]>(
			'SELECT ID FROM SEANCE WHERE ID_GROUPE = ? AND DATE_SEANCE = ? LIMIT 1',
			[groupId, startDate]
		);

		if (seanceRows.length === 0) {
			return json({ error: 'No seance found for this date' }, { status: 400 });
		}

		const seanceId = seanceRows[0].ID;
		const currentDate = new Date().toISOString().split('T')[0];

		const justifiee = 0;

		// Insert absence record
		const [insertResult] = await pool.query<ResultSetHeader>(
			`INSERT INTO ABSENCE (ID_ETUDIANT, ID_SEANCE, JUSTIFIEE, DATE_SAISIE, SAISIE_PAR, MOTIF)
			 VALUES (?, ?, ?, ?, ?, ?)`,
			[studentId, seanceId, justifiee, currentDate, studentIdParam, motif]
		);

		const absenceId = insertResult.insertId;

		// Handle file attachment if provided
		if (attachment && attachment.size > 0) {
			// Store a reference URL - in production, upload to cloud storage
			const fileUrl = `/uploads/${absenceId}-${attachment.name}`;

			await pool.query(
				`INSERT INTO JUSTIFICATIF (ID_ABSENCE, FICHIER_URL, DATE_DEPOT, STATUT_VALIDATION, COMMENTAIRE)
				 VALUES (?, ?, ?, ?, ?)`,
				[absenceId, fileUrl, currentDate, 'En attente', description || null]
			);
		}

		return json(
			{
				success: true,
				absenceId,
				message: 'Absence declared successfully',
				declared: {
					id: absenceId,
					type: 'Absence',
					startDate,
					motif,
					status: 'En attente'
				}
			},
			{ status: 201 }
		);
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		console.error('API Error in /student/api/declare:', message);
		return json({ error: `Failed to declare absence. ${message}` }, { status: 500 });
	}
};
