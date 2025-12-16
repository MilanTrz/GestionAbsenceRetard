import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';
import type { Teacher } from '$lib/models/Teacher';

export async function GET() {
	try {
		const [rowsTeacher] = await pool.query<RowDataPacket[]>(
			`SELECT u.ID, u.PRENOM, u.NOM, e.DOMAINE FROM UTILISATEUR u 
            JOIN ENSEIGNANT e ON e.ID_UTILISATEUR = u.ID 
            WHERE  u.ROLES = 'ENSEIGNANT' OR u.ROLES = 'RESPONSABLE' LIMIT 3`
		);

		const [rowsIsManager] = await pool.query<RowDataPacket[]>(`
            SELECT r.ID_UTILISATEUR, a.NOM FROM RESPONSABLE_ANNEE r
            JOIN ANNEE_FORMATION a on a.ID_RESPONSABLE_ANNEE = r.ID_UTILISATEUR
            `);

		if (rowsTeacher.length == 0) {
			return new Response(JSON.stringify({ message: 'Table Vide' }), {
				status: 400
			});
		}

		const managerMap = new Map<number, string>(rowsIsManager.map((r) => [r.ID_UTILISATEUR, r.NOM]));

		const teachers: Teacher[] = rowsTeacher.map((row) => ({
			name: row.PRENOM,
			last_name: row.NOM,
			domain: row.DOMAINE,
			responsable_annee: managerMap.get(row.ID)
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
