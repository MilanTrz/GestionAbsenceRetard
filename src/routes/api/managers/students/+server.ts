import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import type { studentList } from '$lib/models/studentList';
export async function POST({ request }: RequestEvent) {
	const { promotionName } = await request.json();
	try {
		const [rows] = await pool.query<RowDataPacket[]>(
			`
                SELECT 
                u.ID AS ID_ETUDIANT,
            CONCAT(u.PRENOM, ' ', u.NOM) AS ETUDIANT,
            g.NOM AS GROUPE,
            ROUND(
                100 - (
                    (COUNT(DISTINCT a.ID) * 100.0) / 
                    NULLIF(COUNT(DISTINCT s.ID), 0)
                ), 
            0) AS ASSIDUITE_POURCENT,
            COUNT(DISTINCT a.ID) AS NOMBRE_ABSENCES,
            COUNT(DISTINCT r.ID) AS NOMBRE_RETARDS,
            CASE 
                WHEN (100 - ((COUNT(DISTINCT a.ID) * 100.0) / NULLIF(COUNT(DISTINCT s.ID), 0))) >= 90 THEN 'Régulier'
                WHEN (100 - ((COUNT(DISTINCT a.ID) * 100.0) / NULLIF(COUNT(DISTINCT s.ID), 0))) >= 85 THEN 'Alerte'
                ELSE 'Décrochage'
            END AS STATUT
        FROM 
            ETUDIANT e
            INNER JOIN UTILISATEUR u ON u.ID = e.ID_UTILISATEUR
            INNER JOIN GROUPE g ON g.ID = e.ID_GROUPE
            INNER JOIN ANNEE_FORMATION af ON af.ID = g.ID_ANNEE_FORMATION
            LEFT JOIN SEANCE s ON s.ID_GROUPE = g.ID
            LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID AND a.ID_SEANCE = s.ID
            LEFT JOIN RETARD r ON r.ID_ETUDIANT = e.ID AND r.ID_SEANCE = s.ID
        WHERE 
            af.NOM = ? 
        GROUP BY 
            e.ID, u.PRENOM, u.NOM, g.NOM
        HAVING 
            COUNT(DISTINCT s.ID) > 0
        ORDER BY 
            g.NOM, STATUT DESC, ASSIDUITE_POURCENT DESC;
            `,
			[promotionName]
		);
		const studentList: studentList[] = rows.map((r) => {
			const nameParts = r.ETUDIANT.split(' ');
			const firstName = nameParts[0];
			const lastName = nameParts.slice(1).join(' ') || '';
			return {
                id: r.ID_ETUDIANT,
				name: firstName,
				lastName: lastName,
				groupName: r.GROUPE,
				attendance: r.ASSIDUITE_POURCENT,
				nbAbs: r.NOMBRE_ABSENCES,
				nbRetard: r.NOMBRE_RETARDS,
				Statut: r.STATUT
			};
		});
		return new Response(JSON.stringify({ studentList }), {
			status: 200
		});
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
