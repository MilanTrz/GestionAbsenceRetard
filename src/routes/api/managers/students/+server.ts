import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import type { studentList } from '$lib/models/studentList';
import { logWithUser } from '$lib/server/logger';
/**
 * Fetches a list of students for a specific promotion, including their name, group, attendance percentage, number of absences, number of latenesses, and status based on their attendance patterns.
 * @param {RequestEvent} event - The incoming request event containing the promotion name in the JSON body.
 * @return {Response} A response containing the list of students for the specified promotion, or an error message if the operation fails.
 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
 */

export async function POST({ request, ...event }: RequestEvent) {
	const { promotionName } = await request.json();
	try {
		const [students] = await pool.query<RowDataPacket[]>(
			`
				SELECT 
				u.ID AS ID_ETUDIANT,
			u.ID AS ID_UTILISATEUR,
			u.PRENOM AS PRENOM,
			u.NOM AS NOM,
			CONCAT(u.PRENOM, ' ', u.NOM) AS ETUDIANT,
			g.NOM AS GROUPE,
			COUNT(DISTINCT aCount.ID) AS NOMBRE_ABSENCES,
			COUNT(DISTINCT r.ID) AS NOMBRE_RETARDS,
			ROUND(
				GREATEST(
					100 - (
						(COUNT(DISTINCT aCount.ID) * 100.0) /
						NULLIF(COUNT(DISTINCT s.ID), 0)
					),
					0
				),
			0) AS ASSIDUITE_POURCENT,
			CASE 
				WHEN COUNT(DISTINCT aCount.ID) >= 4 THEN 'Alerte'
				WHEN GREATEST(
					100 - (
						(COUNT(DISTINCT aCount.ID) * 100.0) /
						NULLIF(COUNT(DISTINCT s.ID), 0)
					),
					0
				) >= 90 THEN 'Régulier'
				WHEN GREATEST(
					100 - (
						(COUNT(DISTINCT aCount.ID) * 100.0) /
						NULLIF(COUNT(DISTINCT s.ID), 0)
					),
					0
				) >= 85 THEN 'Alerte'
				ELSE 'Décrochage'
			END AS STATUT
		FROM 
			ETUDIANT e
			INNER JOIN UTILISATEUR u ON u.ID = e.ID_UTILISATEUR
			INNER JOIN GROUPE g ON g.ID = e.ID_GROUPE
			INNER JOIN ANNEE_FORMATION af ON af.ID = g.ID_ANNEE_FORMATION
			LEFT JOIN SEANCE s ON s.ID_GROUPE = g.ID
			LEFT JOIN ABSENCE aAttend ON aAttend.ID_ETUDIANT = e.ID
				AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_FIN) >= aAttend.DEBUT_ABSENCE
				AND CONCAT(s.DATE_SEANCE, ' ', s.HEURE_DEBUT) <= COALESCE(aAttend.FIN_ABSENCE, aAttend.DEBUT_ABSENCE)
			LEFT JOIN ABSENCE aCount ON aCount.ID_ETUDIANT = e.ID
				AND YEAR(aCount.DEBUT_ABSENCE) = YEAR(CURDATE())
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

		const studentList: studentList[] = students.map((student) => {
			const assiduitePourcent = Number(student.ASSIDUITE_POURCENT ?? 0);
			const statut = student.STATUT ?? 'Régulier';

			return {
				id: student.ID_UTILISATEUR,
				name: student.PRENOM,
				lastName: student.NOM,
				groupName: student.GROUPE,
				attendance: assiduitePourcent,
				nbAbs: student.NOMBRE_ABSENCES,
				nbRetard: student.NOMBRE_RETARDS,
				Statut: statut
			};
		});
		studentList.sort((a, b) => {
			const statusOrder: { [key: string]: number } = { Décrochage: 0, Alerte: 1, Régulier: 2 };
			const statusCompare = statusOrder[a.Statut] - statusOrder[b.Statut];
			if (statusCompare !== 0) return statusCompare;
			return b.attendance - a.attendance;
		});
		logWithUser(
			event as RequestEvent,
			'info',
			`Student list for promotion ${promotionName} retrieved successfully. Total students: ${studentList.length}.`
		);
		return new Response(JSON.stringify({ studentList }), {
			status: 200
		});
	} catch (error) {
		logWithUser(
			event as RequestEvent,
			'error',
			`Error retrieving student list for promotion ${promotionName}: ${error}`
		);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
