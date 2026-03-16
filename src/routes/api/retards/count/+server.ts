import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from '@sveltejs/kit';

export async function GET(event: RequestEvent) {
	const { url } = event;
	try {
		const yearParam = url.searchParams.get('year');
		let query = 'SELECT count(ID) AS NBRETARD FROM RETARD';
		const params: string[] = [];

		if (yearParam) {
			const startYear = parseInt(yearParam.split('-')[0]);
			const startDate = `${startYear}-09-01`;
			const endDate = `${startYear + 1}-08-31`;
			query += ' WHERE DATE_SAISIE BETWEEN ? AND ?';
			params.push(startDate, endDate);
		}

		const [rowsRetard] = await pool.query<RowDataPacket[]>(query, params);

		const totalRetard = rowsRetard[0].NBRETARD ?? 0;
		logWithUser(event, 'info', `Nombre de retard récupéré avec succès. Total: ${totalRetard}.`);
		return new Response(
			JSON.stringify({
				message: 'Nombre de retard recupérer avec succès',
				totalRetard
			})
		);
	} catch (error) {
		logWithUser(event, 'error', `Error fetching retard count: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
