import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';
import {Logger} from '$lib/server/logger';

export async function GET({ url }: { url: URL }) {
    try {
        const yearParam = url.searchParams.get('year');
        let query = 'SELECT count(ID) AS NBABSENCES FROM ABSENCE';
        const params: string[] = [];

        if (yearParam) {
            const startYear = parseInt(yearParam.split('-')[0]);
            const startDate = `${startYear}-09-01`;
            const endDate = `${startYear + 1}-08-31`;
            query += ' WHERE DEBUT_ABSENCE BETWEEN ? AND ?';
            params.push(startDate, endDate);
        }

        const [rowsAbsence] = await pool.query<RowDataPacket[]>(query, params);

        const totalAbsence = rowsAbsence[0].NBABSENCES ?? 0;

        Logger.info(`Absence count retrieved successfully${yearParam ? ` for year ${yearParam}` : ''}: ${totalAbsence} absences.`);
        return new Response(
            JSON.stringify({
                message: 'Nombre d\'absences récupéré avec succès',
                totalAbsence
            })
        );
    } catch (error) {
        Logger.error(`Error retrieving absence count: ${error}`);
        return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
            status: 500
        });
    }
}
