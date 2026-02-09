import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';

export async function GET({ url }: { url: URL }) {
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

		return new Response(
			JSON.stringify({
				message: 'Nombre de retard recupérer avec succès',
				totalRetard
			})
		);
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
