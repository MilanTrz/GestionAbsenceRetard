import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
export async function POST({ request }: RequestEvent) {
	const { promotionName } = await request.json();
	try {
		const [rowsTotalStudent] = await pool.query<RowDataPacket[]>(
			`
            SELECT COUNT(e.ID) AS nbStudent 
            FROM ANNEE_FORMATION a 
            JOIN GROUPE g ON a.ID = g.ID_ANNEE_FORMATION 
            JOIN ETUDIANT e ON g.ID = e.ID_GROUPE 
            WHERE a.NOM = ?
            `,
			[promotionName]
		);

		const [rowsTotalAlerte] = await pool.query<RowDataPacket[]>(
			`
            SELECT COUNT(n.ID) AS nbAlerte 
            FROM NOTIFICATION n 
            JOIN ETUDIANT e ON n.ID_ETUDIANT = e.ID 
            JOIN GROUPE g ON e.ID_GROUPE = g.ID 
            JOIN ANNEE_FORMATION a ON g.ID_ANNEE_FORMATION = a.ID 
            WHERE a.NOM = ? AND n.TYPE = 'ALERTE' AND n.REALISEE = b'1'
            `,
			[promotionName]
		);

		const [rowsTotalConvocation] = await pool.query<RowDataPacket[]>(
			`
            SELECT COUNT(n.ID) AS nbConvocation 
            FROM NOTIFICATION n 
            JOIN ETUDIANT e ON n.ID_ETUDIANT = e.ID 
            JOIN GROUPE g ON e.ID_GROUPE = g.ID 
            JOIN ANNEE_FORMATION a ON g.ID_ANNEE_FORMATION = a.ID 
            WHERE a.NOM = ? AND n.TYPE = 'CONVOCATION'
            `,
			[promotionName]
		);

		const [rowsAssiduiteMoyenne] = await pool.query<RowDataPacket[]>(
			`
            SELECT 
			ROUND(
				(COUNT(CASE WHEN abs.ID IS NULL THEN 1 END) * 100.0) / 
				NULLIF(COUNT(s.ID), 0), 2
			) AS taux_assiduité
		FROM ETUDIANT e
		JOIN GROUPE g ON e.ID_GROUPE = g.ID
		JOIN ANNEE_FORMATION af ON g.ID_ANNEE_FORMATION = af.ID
		CROSS JOIN SEANCE s ON s.ID_GROUPE = g.ID
		LEFT JOIN ABSENCE abs ON abs.ID_ETUDIANT = e.ID 
			AND s.DATE_SEANCE BETWEEN DATE(abs.DEBUT_ABSENCE) AND DATE(abs.FIN_ABSENCE)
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
