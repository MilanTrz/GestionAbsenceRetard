import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import type { absenceHistory } from '$lib/models/absenceHistory';
export async function POST({ request }: RequestEvent) {
	const { promotionName } = await request.json();
	try {
		const [rows] = await pool.query<RowDataPacket[]>(
			`
                        SELECT 
            DATE_FORMAT(s.DATE_SEANCE, '%Y-%m-%d') AS DATE_SEANCE,
            c.INTITULE AS COURS,
            COUNT(DISTINCT a.ID) AS NOMBRE_ABSENTS,
            COUNT(DISTINCT e.ID) AS NOMBRE_ETUDIANTS,
            ROUND(
                (COUNT(DISTINCT a.ID) * 100.0) / COUNT(DISTINCT e.ID),
                0
            ) AS POURCENTAGE_ABSENTS
        FROM 
            SEANCE s
            INNER JOIN COURS c ON c.ID = s.ID_COURS
            INNER JOIN GROUPE g ON g.ID = s.ID_GROUPE
            INNER JOIN ANNEE_FORMATION af ON af.ID = g.ID_ANNEE_FORMATION
            INNER JOIN ETUDIANT e ON e.ID_GROUPE = g.ID
            LEFT JOIN ABSENCE a ON a.ID_SEANCE = s.ID AND a.ID_ETUDIANT = e.ID
        WHERE 
            af.ID = ?  -- L'ID de ta promotion, oh !
        GROUP BY 
            s.ID, s.DATE_SEANCE, c.INTITULE
        HAVING
            COUNT(DISTINCT a.ID) > 0  -- Seulement les séances avec des absences
        ORDER BY 
            s.DATE_SEANCE DESC;
            `,
			[promotionName]
		);
		const absenceHistory: absenceHistory[] = rows.map((r) => ({
			dateSeance: r.DATE_SEANCE,
			cours: r.COURS,
			totalAbsents: r.NOMBRE_ABSENTS,
			totalStudents: r.NOMBRE_ETUDIANTS,
			pourcentAbsents: r.POURCENTAGE_ABSENTS
		}));
		return new Response(JSON.stringify(absenceHistory), {
			status: 200
		});
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
