import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
export async function POST({ request }: RequestEvent) {
	const { promotionName } = await request.json();
	try {
		const [rowsTotalStudent] = await pool.query<RowDataPacket[]>(
			`
            SELECT COUNT(e.ID) AS nbStudent FROM ANNEE_FORMATION a JOIN GROUPE g on a.ID = g.ID_ANNEE_FORMATION JOIN ETUDIANT e on g.ID = e.ID_GROUPE WHERE a.NOM = ?
            `,
			[promotionName]
		);

		const [rowsTotalAlerte] = await pool.query<RowDataPacket[]>(
			`
            SELECT count(n.ID) AS nbAlerte FROM NOTIFICATION n JOIN ETUDIANT e on n.ID_ETUDIANT = e.ID JOIN GROUPE g on e.ID_GROUPE = g.ID JOIN ANNEE_FORMATION a on g.ID_ANNEE_FORMATION = a.ID WHERE a.NOM = ? AND n.TYPE = 'ALERTE'  AND REALISEE = 1
            `,
			[promotionName]
		);

		const [rowsTotalConvocation] = await pool.query<RowDataPacket[]>(
			`
            SELECT count(n.ID) AS nbConvocation FROM NOTIFICATION n JOIN ETUDIANT e on n.ID_ETUDIANT = e.ID JOIN GROUPE g on e.ID_GROUPE = g.ID JOIN ANNEE_FORMATION a on g.ID_ANNEE_FORMATION = a.ID WHERE n.TYPE = 'CONVOCATION' AND a.NOM = ?
            `,
			[promotionName]
		);

		const [rowsAssiduiteMoyenne] = await pool.query<RowDataPacket[]>(
			`
            SELECT 
				ROUND(
					100 - (
						(COUNT(DISTINCT abs.ID) * 100.0) / 
						NULLIF(COUNT(DISTINCT e.ID) * COUNT(DISTINCT s.ID), 0)
					)
				, 2) AS taux_assiduité
			FROM ABSENCE abs
			RIGHT JOIN SEANCE s ON abs.ID_SEANCE = s.ID
			RIGHT JOIN ETUDIANT e ON abs.ID_ETUDIANT = e.ID AND s.ID_GROUPE = e.ID_GROUPE
			INNER JOIN GROUPE g ON e.ID_GROUPE = g.ID
			INNER JOIN ANNEE_FORMATION af ON g.ID_ANNEE_FORMATION = af.ID
			WHERE af.NOM = ?
            `,
			[promotionName]
		);
		const totalStudents = rowsTotalStudent[0]?.nbStudent || 0;
		const totalAlertes = rowsTotalAlerte[0]?.nbAlerte || 0;
		const totalConvocations = rowsTotalConvocation[0]?.nbConvocation || 0;
		const totalAbsences = rowsAssiduiteMoyenne[0]?.taux_assiduité || 0;

		return new Response(
			JSON.stringify({
				totalStudents,
				totalAlertes,
				totalConvocations,
				totalAbsences
			}),
			{ status: 200 }
		);
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
