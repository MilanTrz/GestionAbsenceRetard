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
				u.ID AS ID_UTILISATEUR,
				u.PRENOM,
				u.NOM,
				g.NOM AS GROUPE,
				g.ID AS ID_GROUPE,
				e.ID AS ID_ETUDIANT,
				COALESCE(seances.TOTAL_SEANCES, 0) AS TOTAL_SEANCES,
				COALESCE(absences.NOMBRE_ABSENCES, 0) AS NOMBRE_ABSENCES,
				COALESCE(retards.NOMBRE_RETARDS, 0) AS NOMBRE_RETARDS,
				COALESCE(abs_seances.NOMBRE_ABSENCES_SEANCES, 0) AS NOMBRE_ABSENCES_SEANCES
			FROM 
				ETUDIANT e
				INNER JOIN UTILISATEUR u ON u.ID = e.ID_UTILISATEUR
				INNER JOIN GROUPE g ON g.ID = e.ID_GROUPE
				INNER JOIN ANNEE_FORMATION af ON af.ID = g.ID_ANNEE_FORMATION
				LEFT JOIN (
					SELECT ID_GROUPE, COUNT(DISTINCT ID) AS TOTAL_SEANCES
					FROM SEANCE
					GROUP BY ID_GROUPE
				) seances ON seances.ID_GROUPE = g.ID
				LEFT JOIN (
					SELECT ID_ETUDIANT, COUNT(DISTINCT ID) AS NOMBRE_ABSENCES
					FROM ABSENCE
					GROUP BY ID_ETUDIANT
				) absences ON absences.ID_ETUDIANT = e.ID
				LEFT JOIN (
					SELECT ID_ETUDIANT, COUNT(DISTINCT ID) AS NOMBRE_RETARDS
					FROM RETARD
					GROUP BY ID_ETUDIANT
				) retards ON retards.ID_ETUDIANT = e.ID
				LEFT JOIN (
					SELECT 
						e2.ID AS ID_ETUDIANT,
						COUNT(DISTINCT s.ID) AS NOMBRE_ABSENCES_SEANCES
					FROM ETUDIANT e2
					INNER JOIN SEANCE s ON s.ID_GROUPE = e2.ID_GROUPE
					INNER JOIN ABSENCE a ON a.ID_ETUDIANT = e2.ID
						AND s.DATE_SEANCE BETWEEN DATE(a.DEBUT_ABSENCE) AND DATE(a.FIN_ABSENCE)
					GROUP BY e2.ID
				) abs_seances ON abs_seances.ID_ETUDIANT = e.ID
			WHERE 
				af.NOM = ?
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
