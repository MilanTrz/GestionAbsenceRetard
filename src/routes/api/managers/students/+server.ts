import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import type { studentList } from '$lib/models/studentList';

export async function POST({ request }: RequestEvent) {
	const { promotionName } = await request.json();
	try {

		const [students] = await pool.query<RowDataPacket[]>(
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
            LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID 
            LEFT JOIN RETARD r ON r.ID_ETUDIANT = e.ID 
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

		const studentList: studentList[] = students.map((student) => {
			const totalSeances = student.TOTAL_SEANCES;
			const nombreAbsences = student.NOMBRE_ABSENCES;
			const nombreAbsencesSeances = student.NOMBRE_ABSENCES_SEANCES;
			const nombreRetards = student.NOMBRE_RETARDS;

			const assiduitePourcent = totalSeances > 0 
				? Math.round(((totalSeances - Math.min(nombreAbsencesSeances, totalSeances)) * 100) / totalSeances)
				: 0;

			let statut = 'Régulier';
			if (nombreAbsencesSeances >= 4) {
				statut = 'Décrochage';
			} else if (assiduitePourcent < 90 && assiduitePourcent >= 85) {
				statut = 'Alerte';
			} else if (assiduitePourcent < 85) {
				statut = 'Décrochage';
			}

			return {
				id: student.ID_UTILISATEUR,
				name: student.PRENOM,
				lastName: student.NOM,
				groupName: student.GROUPE,
				attendance: assiduitePourcent,
				nbAbs: nombreAbsences,
				nbRetard: nombreRetards,
				Statut: statut
			};
		});

		studentList.sort((a, b) => {
			const statusOrder: { [key: string]: number } = { 'Décrochage': 0, 'Alerte': 1, 'Régulier': 2 };
			const statusCompare = statusOrder[a.Statut] - statusOrder[b.Statut];
			if (statusCompare !== 0) return statusCompare;
			return b.attendance - a.attendance;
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
