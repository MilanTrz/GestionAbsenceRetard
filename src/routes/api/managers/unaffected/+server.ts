import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';
/**
 * Fetches a list of teachers who are not currently assigned as responsible for any year, allowing them to be selected for assignment as responsible for a year.
 * @return {Response} A response containing the list of teachers who are not responsible for any year, or an error message if the operation fails.
 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
 * 
 */
export async function GET() {
	try {
		const [rows] = await pool.query<RowDataPacket[]>(
			`SELECT DISTINCT u.ID, u.PRENOM, u.NOM 
			FROM UTILISATEUR u 
			INNER JOIN ENSEIGNANT e ON e.ID_UTILISATEUR = u.ID
			WHERE u.ID NOT IN (
				SELECT ra.ID_UTILISATEUR FROM RESPONSABLE_ANNEE ra
				INNER JOIN ANNEE_FORMATION af ON af.ID_RESPONSABLE_ANNEE = ra.ID
			)
			ORDER BY u.NOM, u.PRENOM`
		);

		const managers = rows.map((row) => ({
			id: row.ID,
			name: row.PRENOM,
			lastName: row.NOM,
			label: `${row.PRENOM} ${row.NOM} (${row.ID})`
		}));

		return new Response(
			JSON.stringify({
				message: 'Enseignants non responsables récupérés avec succès',
				managers
			})
		);
	} catch (error) {
		console.error('Erreur récupération enseignants non responsables:', error);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
