import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';
import type { RequestEvent } from '@sveltejs/kit';
import { logWithUser } from '$lib/server/logger';
export async function POST({ request, ...event }: RequestEvent) {
	const { yearsChoose } = await request.json();

	const startYear = yearsChoose.split('-')[0];
	const endYear = parseInt(yearsChoose.split('-')[1]);

	try {
		const [rowsAbandonment] = await pool.query<RowDataPacket[]>(
			`
			SELECT 
				ROUND(
					(COUNT(DISTINCT CASE WHEN E.ABANDON = 1 THEN E.ID END) * 100.0) / 
					NULLIF(COUNT(DISTINCT E.ID), 0),
					2
				) as taux_abandon
			FROM ETUDIANT E
			INNER JOIN GROUPE G ON E.ID_GROUPE = G.ID
			INNER JOIN ANNEE_FORMATION AF ON G.ID_ANNEE_FORMATION = AF.ID
			WHERE AF.ANNEE_UNIVERSITAIRE = ?
			`,
			[startYear]
		);

		const [rowsAbsence] = await pool.query<RowDataPacket[]>(
			`
			SELECT 
				ROUND(
					COALESCE(
						(SELECT COUNT(*) 
						 FROM ABSENCE A
						 INNER JOIN ETUDIANT E2 ON A.ID_ETUDIANT = E2.ID
						 INNER JOIN GROUPE G2 ON E2.ID_GROUPE = G2.ID
						 INNER JOIN ANNEE_FORMATION AF2 ON G2.ID_ANNEE_FORMATION = AF2.ID
						 WHERE AF2.ANNEE_UNIVERSITAIRE = ?
						   AND (
							   (YEAR(A.DEBUT_ABSENCE) = ? AND MONTH(A.DEBUT_ABSENCE) >= 9) OR
							   (YEAR(A.DEBUT_ABSENCE) = ? AND MONTH(A.DEBUT_ABSENCE) <= 6)
						   )
						) * 1.0 / NULLIF(COUNT(DISTINCT E.ID), 0),
						0
					), 1
				) as moyenne_absence
			FROM ETUDIANT E
			INNER JOIN GROUPE G ON E.ID_GROUPE = G.ID
			INNER JOIN ANNEE_FORMATION AF ON G.ID_ANNEE_FORMATION = AF.ID
			WHERE AF.ANNEE_UNIVERSITAIRE = ?
			`,
			[startYear, startYear, endYear, startYear]
		);

		const [rowsLatenesses] = await pool.query<RowDataPacket[]>(
			`
			SELECT 
				ROUND(
					COALESCE(
						(SELECT COUNT(*) 
						 FROM RETARD R
						 INNER JOIN ETUDIANT E2 ON R.ID_ETUDIANT = E2.ID
						 INNER JOIN GROUPE G2 ON E2.ID_GROUPE = G2.ID
						 INNER JOIN ANNEE_FORMATION AF2 ON G2.ID_ANNEE_FORMATION = AF2.ID
						 WHERE AF2.ANNEE_UNIVERSITAIRE = ?
						   AND (
							   (YEAR(R.DATE_SAISIE) = ? AND MONTH(R.DATE_SAISIE) >= 9) OR
							   (YEAR(R.DATE_SAISIE) = ? AND MONTH(R.DATE_SAISIE) <= 6)
						   )
						) * 1.0 / NULLIF(COUNT(DISTINCT E.ID), 0),
						0
					), 1
				) as moyenne_retard
			FROM ETUDIANT E
			INNER JOIN GROUPE G ON E.ID_GROUPE = G.ID
			INNER JOIN ANNEE_FORMATION AF ON G.ID_ANNEE_FORMATION = AF.ID
			WHERE AF.ANNEE_UNIVERSITAIRE = ?
			`,
			[startYear, startYear, endYear, startYear]
		);
		logWithUser(
			event as RequestEvent,
			'info',
			`Statistics for promotion ${yearsChoose} retrieved successfully.`
		);
		return new Response(
			JSON.stringify({
				tauxAbandon: rowsAbandonment[0]?.taux_abandon || 0,
				moyenneAbsence: rowsAbsence[0]?.moyenne_absence || 0,
				moyenneRetard: rowsLatenesses[0]?.moyenne_retard || 0
			}),
			{
				status: 200,
				headers: { 'Content-Type': 'application/json' }
			}
		);
	} catch (error) {
		logWithUser(
			event as RequestEvent,
			'error',
			`Error fetching statistics for promotion ${yearsChoose}: ${error}`
		);
		const msg = error instanceof Error ? error.message : String(error);
		return new Response(JSON.stringify({ message: 'Erreur serveur. ' + msg }), {
			status: 500,
			headers: { 'Content-Type': 'application/json' }
		});
	}
}
