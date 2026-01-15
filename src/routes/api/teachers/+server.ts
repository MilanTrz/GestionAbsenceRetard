import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';
import type { Teacher } from '$lib/models/Teacher';

export async function GET() {
	try {
		const [rowsTeacher] = await pool.query<RowDataPacket[]>(
			`SELECT DISTINCT u.ID, u.PRENOM, u.NOM, e.DOMAINE, u.ROLES
			FROM UTILISATEUR u 
			LEFT JOIN ENSEIGNANT e ON e.ID_UTILISATEUR = u.ID 
			WHERE u.ROLES IN ('ENSEIGNANT', 'RESPONSABLE')`
		);
		console.log(rowsTeacher);

		/*const [rowsIsManager] = await pool.query<RowDataPacket[]>(`
            SELECT r.ID_UTILISATEUR, a.NOM AS NOM_FORMATION FROM RESPONSABLE_ANNEE r
            JOIN ANNEE_FORMATION a on a.ID_RESPONSABLE_ANNEE = r.ID
            `);
*/
		if (rowsTeacher.length == 0) {
			return new Response(JSON.stringify({ message: 'Table Vide' }), {
				status: 400
			});
		}

		/*const managerMap = new Map<string, string>(
			rowsIsManager.map((r) => [r.ID_UTILISATEUR, r.NOM_FORMATION])
		);
		*/

		const teachers: Teacher[] = rowsTeacher.map((row) => ({
			name: row.PRENOM,
			last_name: row.NOM,
			domain: row.DOMAINE || 'Non spécifié',
			responsable_annee: row.ROLES || 'Enseignant'
		}));

		return new Response(
			JSON.stringify({
				message: 'Enseignant récupérer avec succès',
				teachers
			})
		);
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
