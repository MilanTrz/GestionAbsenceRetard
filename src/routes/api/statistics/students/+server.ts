import pool from '$lib/server/db';
import type { Formation } from '$lib/models/Formation';
import type { FormationRow } from '$lib/models/FormationRow';
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from '@sveltejs/kit';

export async function GET(event: RequestEvent) {
	try {
		const [rows] = await pool.query<FormationRow[]>(`
    SELECT  
		f.ID as formation_id,
        f.NOM as formation_nom, 
        af.ANNEE_UNIVERSITAIRE,  
		g.ID as groupe_id, 
        g.NOM as groupe_nom,  
        COUNT(e.ID) as nombre_etudiants
    FROM FORMATION f
    INNER JOIN ANNEE_FORMATION af ON af.ID_FORMATION = f.ID
    INNER JOIN GROUPE g ON g.ID_ANNEE_FORMATION = af.ID
    LEFT JOIN ETUDIANT e ON e.ID_GROUPE = g.ID
    WHERE f.ACTIVE = 1 
    GROUP BY f.ID, f.NOM, af.ID, af.ANNEE_UNIVERSITAIRE, g.ID, g.NOM
    ORDER BY f.NOM, g.NOM
`);
		const formations = rows.reduce((acc: Record<string, Formation>, row: FormationRow) => {
			const formationNom = row.formation_nom;
			const formationId = row.formation_id;
			if (!acc[formationNom]) {
				acc[formationNom] = {
					id: formationId,
					nom: formationNom,
					annee: row.ANNEE_UNIVERSITAIRE,
					groupes: []
				};
			}

			acc[formationNom].groupes.push({
				id: row.groupe_id,
				nom: row.groupe_nom,
				nombreEtudiants: row.nombre_etudiants
			});

			return acc;
		}, {});

		const formationsArray: Formation[] = Object.values(formations);
		logWithUser(
			event,
			'info',
			`Formations statistics retrieved successfully. Total formations: ${formationsArray.length}.`
		);
		return new Response(
			JSON.stringify({
				message: 'Utilisateur récupérer avec succès',
				formations: formationsArray
			})
		);
	} catch (error) {
		logWithUser(event, 'error', `Error fetching formations statistics: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
