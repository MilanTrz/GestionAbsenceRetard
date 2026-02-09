import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';

export async function GET() {
	try {
		const [rowsPromotion] = await pool.query<RowDataPacket[]>(
			`
            SELECT 
                COUNT(e.ID) AS totalStudent,
                af.ANNEE_UNIVERSITAIRE as annee_universitaire,
                g.NOM as numero_annee
            FROM ETUDIANT e
            JOIN GROUPE g ON e.ID_GROUPE = g.ID
            JOIN ANNEE_FORMATION af ON g.ID_ANNEE_FORMATION = af.ID
            GROUP BY af.ANNEE_UNIVERSITAIRE, g.NOM
            ORDER BY af.ANNEE_UNIVERSITAIRE DESC, g.NOM ASC
            `
		);

		const promotions = (rowsPromotion || []).map((row) => ({
			total_student: Number(row.totalStudent ?? 0),
			annee_universitaire: String(row.annee_universitaire ?? ''),
			numero_annee: String(row.numero_annee ?? '')
		}));

		return new Response(
			JSON.stringify({
				message: 'Récupération avec succès',
				promotions
			}),
			{ headers: { 'Content-Type': 'application/json' } }
		);
	} catch (error) {
		const msg = error instanceof Error ? error.message : String(error);
		return new Response(JSON.stringify({ message: 'Erreur serveur. ' + msg }), {
			status: 500,
			headers: { 'Content-Type': 'application/json' }
		});
	}
}
