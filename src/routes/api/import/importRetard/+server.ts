import pool from '$lib/server/db';
import Papa from 'papaparse';

interface RetardData {
	id_etudiant: string;
	id_seance: string;
	motif: string;
	date_saisie: string;
	saisi_par: string;
}

export async function POST({ request }) {
	try {
		const { file } = await request.json();

		if (!file) {
			return new Response(JSON.stringify({ message: 'Aucun fichier fourni.' }), {
				status: 400
			});
		}
		const base64Data = file.split(',')[1];
		const csvContent = Buffer.from(base64Data, 'base64').toString('utf-8');

		const results = Papa.parse<RetardData>(csvContent, {
			header: true,
			skipEmptyLines: true,
			transformHeader: (header: string) => header.trim()
		});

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
		const retards: RetardData[] = results.data;
		let insertedCount = 0;
		for (const retard of retards) {
			await pool.query(
				`INSERT INTO RETARD 
					(ID_ETUDIANT, ID_SEANCE, MOTIF, DATE_SAISIE, SAISIE_PAR) 
					VALUES (?, ?, ?, ?, ?)`,
				[
					retard.id_etudiant,
					retard.id_seance,
					retard.motif || null,
					retard.date_saisie,
					retard.saisi_par
				]
			);
			insertedCount++;
		}
		return new Response(
			JSON.stringify({ message: `${insertedCount} retards insérés avec succès` }),
			{
				status: 200
			}
		);
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
