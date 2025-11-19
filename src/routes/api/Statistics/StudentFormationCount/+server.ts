import pool from '$lib/server/db';
import type { Formation } from '$lib/models/Formation';
import type { FormationRow } from '$lib/models/FormationRow';

export async function GET(){
    try{
     const [rows] = await pool.query<FormationRow[]>(`
    SELECT  
        f.NOM as formation_nom, 
        g.ANNEE_UNIVERSITAIRE,   
        g.NOM as groupe_nom,  
        COUNT(e.ID) as nombre_etudiants
    FROM FORMATION f
    INNER JOIN ANNEE_FORMATION af ON af.ID_FORMATION = f.ID
    INNER JOIN GROUPE g ON g.ID_ANNEE_FORMATION = af.ID
    LEFT JOIN ETUDIANT e ON e.ID_GROUPE = g.ID
    WHERE f.ACTIVE = 1 
        AND g.ANNEE_UNIVERSITAIRE = 2024
    GROUP BY f.ID, f.NOM, g.ID, g.NOM, g.ANNEE_UNIVERSITAIRE
    ORDER BY f.NOM, g.NOM
`);
const formations = rows.reduce((acc: Record<string, Formation>, row: FormationRow) => {
    const formationNom = row.formation_nom;
    
    if (!acc[formationNom]) {
        acc[formationNom] = {
            nom: formationNom,
            annee: row.ANNEE_UNIVERSITAIRE,
            groupes: []
        };
    }
    
    acc[formationNom].groupes.push({
        nom: row.groupe_nom,
        nombreEtudiants: row.nombre_etudiants
    });
    
    return acc;
}, {});

const formationsArray: Formation[] = Object.values(formations);

        return new Response(
            JSON.stringify({
                message: 'Utilisateur récupérer avec succès',
                formations :formationsArray
              
            })
        )
    }catch (error) {
        return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
            status: 500
        });
    }
}