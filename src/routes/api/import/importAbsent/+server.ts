import type { Absence } from '$lib/types/absences.ts';
import pool from '$lib/server/db';
import Papa from 'papaparse';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from './$types';
export async function POST({ request, ...event }: RequestEvent) {
	try {
		const { file } = await request.json();

		if (!file) {
			logWithUser(event as RequestEvent, 'warn', 'No file provided in the request body.');
			return new Response(JSON.stringify({ message: 'Aucun fichier fourni.' }), {
				status: 400
			});
		}
		const base64Data = file.split(',')[1];
		const csvContent = Buffer.from(base64Data, 'base64').toString('utf-8');

		const results = Papa.parse<Absence>(csvContent, {
			header: true,
			skipEmptyLines: true,
			transformHeader: (header: string) => header.trim()
		});
		logWithUser(
			event as RequestEvent,
			'info',
			`CSV file parsed successfully with ${results.data.length} records.`
		);
		if (results.errors.length > 0) {
			return new Response(
				JSON.stringify({
					message: 'Erreur de parsing CSV.',
					errors: results.errors
				}),
				{
					status: 400
				}
			);
		}
		const absents: Absence[] = results.data;
		let insertedCount = 0;
		for (const absent of absents) {
			await pool.query(
				`INSERT INTO ABSENCE
                    (ID, ID_ETUDIANT, JUSTIFIEE, DATE_SAISIE, SAISIE_PAR, MOTIF, DEBUT_ABSENCE, FIN_ABSENCE) 
                    VALUES (?, ?, ?, ?, ?, ?, ?,?)`,
				[
					absent.id,
					absent.studentId || null,
					absent.justified ? 1 : 0,
					absent.date || null,
					absent.enteredBy || null,
					absent.reason || null,
					absent.beginningAbsent || null,
					absent.endAbsent || null
				]
			);
			insertedCount = insertedCount + 1;
		}
		logWithUser(
			event as RequestEvent,
			'info',
			`Inserted ${insertedCount} absences into the database successfully.`
		);
		return new Response(JSON.stringify({ message: 'Insertion avec succès' }), {
			status: 200
		});
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error processing CSV import: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
