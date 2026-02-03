import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';

export async function POST({ request }) {
	const { yearsChoose } = await request.json();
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
			WHERE G.ANNEE_UNIVERSITAIRE = ?
			`,
			[yearsChoose]
		);

		const [rowsAbsence] = await pool.query<RowDataPacket[]>(
			`
			SELECT 
				ROUND(
					(COUNT(DISTINCT CASE WHEN A.ID IS NOT NULL THEN E.ID END) * 100.0) / 
					NULLIF(COUNT(DISTINCT E.ID), 0),
					2
				) as taux_absence
			FROM ETUDIANT E
			INNER JOIN GROUPE G ON E.ID_GROUPE = G.ID
			LEFT JOIN ABSENCE A ON A.ID_ETUDIANT = E.ID 
				AND YEAR(A.DEBUT_ABSENCE) = ?
			WHERE G.ANNEE_UNIVERSITAIRE = ?
			`,
			[yearsChoose, yearsChoose]
		);
		const [rowsLatenesses] = await pool.query<RowDataPacket[]>(
			`
			SELECT 
				ROUND(
					(COUNT(DISTINCT CASE WHEN R.ID IS NOT NULL THEN E.ID END) * 100.0) / 
					NULLIF(COUNT(DISTINCT E.ID), 0),
					2
				) as taux_retard
			FROM ETUDIANT E
			INNER JOIN GROUPE G ON E.ID_GROUPE = G.ID
			LEFT JOIN RETARD R ON R.ID_ETUDIANT = E.ID
				AND YEAR(R.DATE_SAISIE) = ?
			WHERE G.ANNEE_UNIVERSITAIRE = ?
			`,
			[yearsChoose, yearsChoose]
		);
		return new Response(
			JSON.stringify({
				tauxAbandon: rowsAbandonment[0]?.taux_abandon || 0,
				tauxAbsence: rowsAbsence[0]?.taux_absence || 0,
				tauxRetard: rowsLatenesses[0]?.taux_retard || 0
			}),
			{
				status: 200,
				headers: { 'Content-Type': 'application/json' }
			}
		);
	} catch (error) {
		const msg = error instanceof Error ? error.message : String(error);
		return new Response(JSON.stringify({ message: 'Erreur serveur. ' + msg }), {
			status: 500,
			headers: { 'Content-Type': 'application/json' }
		});
	}
}
