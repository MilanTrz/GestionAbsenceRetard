import type { FormationResult } from '$lib/models/Formation';
import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db.js';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from '@sveltejs/kit';

export async function GET(event: RequestEvent) {
	const { url } = event;
	try {
		const yearParam = url.searchParams.get('year');
		const params: string[] = [];

		if (yearParam) {
			const startYear = parseInt(yearParam.split('-')[0]);
			const startDate = `${startYear}-09-01`;
			const endDate = `${startYear + 1}-08-31`;
			params.push(startDate, endDate, startDate, endDate);
		}

		const [rowsIncident] = await pool.query<RowDataPacket[]>(
			`
            SELECT 
                f.ID,
                f.NOM as name,
                f.CODE,
                f.ACTIVE,
                COUNT(DISTINCT a.ID) as nombre_absences,
                COUNT(DISTINCT r.ID) as nombre_retards,
                (COUNT(DISTINCT a.ID) + COUNT(DISTINCT r.ID)) as incidents
            FROM FORMATION f
            LEFT JOIN ANNEE_FORMATION af ON f.ID = af.ID_FORMATION
            LEFT JOIN GROUPE g ON af.ID = g.ID_ANNEE_FORMATION
            LEFT JOIN ETUDIANT e ON g.ID = e.ID_GROUPE
            LEFT JOIN ABSENCE a ON e.ID = a.ID_ETUDIANT${yearParam ? ' AND a.DEBUT_ABSENCE BETWEEN ? AND ?' : ''}
            LEFT JOIN RETARD r ON e.ID = r.ID_ETUDIANT${yearParam ? ' AND r.DATE_SAISIE BETWEEN ? AND ?' : ''}
            GROUP BY f.ID, f.NOM, f.CODE, f.ACTIVE
            ORDER BY incidents DESC, f.NOM ASC
        `,
			params
		);
		type DBRow = RowDataPacket & { name?: string; incidents?: number | string };
		const formations: FormationResult[] = ((rowsIncident || []) as DBRow[]).map((formation) => ({
			id: formation.ID,
			name: String(formation.name ?? ''),
			incidents: Number(formation.incidents ?? 0),
			progress: 0
		}));
		logWithUser(event, 'info', `Incidents retrieved successfully for year ${yearParam}`);
		return new Response(
			JSON.stringify({
				message: 'Récupération avec succès',
				formations
			}),
			{ headers: { 'Content-Type': 'application/json' } }
		);
	} catch (error) {
		logWithUser(event, 'error', `Error retrieving incidents  ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur. ' + error }), {
			status: 500,
			headers: { 'Content-Type': 'application/json' }
		});
	}
}
