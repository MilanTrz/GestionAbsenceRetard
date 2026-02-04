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
    af.NOM AS annee_formation,
    
    -- Nombre d'étudiants
    COUNT(DISTINCT e.ID) AS nb_etudiants,
    
    -- Calcul des heures théoriques (somme de : nb_étudiants_par_groupe × heures_cours_par_groupe)
    SUM(groupe_stats.nb_etudiants_groupe * groupe_stats.heures_cours_groupe) AS heures_theoriques_total,
    
    -- Nombre d'absences
    COUNT(a.ID) AS nb_absences,
    
    -- Total heures d'absence
    COALESCE(SUM(TIMESTAMPDIFF(HOUR, a.DEBUT_ABSENCE, a.FIN_ABSENCE)), 0) AS heures_absence_total,
    
    ROUND(
        (SUM(groupe_stats.nb_etudiants_groupe * groupe_stats.heures_cours_groupe) - 
         COALESCE(SUM(TIMESTAMPDIFF(HOUR, a.DEBUT_ABSENCE, a.FIN_ABSENCE)), 0)) * 100.0 / 
        NULLIF(SUM(groupe_stats.nb_etudiants_groupe * groupe_stats.heures_cours_groupe), 0)
    , 2) AS taux_assiduite_percent

FROM 
    ANNEE_FORMATION af

    INNER JOIN (
        SELECT 
            g.ID_ANNEE_FORMATION,
            g.ID as ID_GROUPE,
            COUNT(DISTINCT e2.ID) as nb_etudiants_groupe,
            COALESCE(SUM(TIMESTAMPDIFF(HOUR, s2.HEURE_DEBUT, s2.HEURE_FIN)), 0) as heures_cours_groupe
        FROM GROUPE g
        LEFT JOIN ETUDIANT e2 ON g.ID = e2.ID_GROUPE
        LEFT JOIN SEANCE s2 ON g.ID = s2.ID_GROUPE
        GROUP BY g.ID_ANNEE_FORMATION, g.ID
    ) AS groupe_stats ON af.ID = groupe_stats.ID_ANNEE_FORMATION
    
    LEFT JOIN GROUPE g ON af.ID = g.ID_ANNEE_FORMATION
    LEFT JOIN ETUDIANT e ON g.ID = e.ID_GROUPE
    LEFT JOIN ABSENCE a ON e.ID = a.ID_ETUDIANT

WHERE 
    af.NOM = ?  

GROUP BY 
    af.NOM;
            `,
			[promotionName]
		);
		const totalStudents = rowsTotalStudent[0]?.nbStudent || 0;
		const totalAlertes = rowsTotalAlerte[0]?.nbAlerte || 0;
		const totalConvocations = rowsTotalConvocation[0]?.nbConvocation || 0;
		const totalAbsences = rowsAssiduiteMoyenne[0]?.taux_assiduite_percent || 0;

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
