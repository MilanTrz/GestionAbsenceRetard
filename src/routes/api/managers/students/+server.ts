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
				CONCAT(u.PRENOM, ' ', u.NOM) AS ETUDIANT,
				g.NOM AS GROUPE,
				g.ID AS ID_GROUPE,
				e.ID AS ID_ETUDIANT
			FROM 
				ETUDIANT e
				INNER JOIN UTILISATEUR u ON u.ID = e.ID_UTILISATEUR
				INNER JOIN GROUPE g ON g.ID = e.ID_GROUPE
				INNER JOIN ANNEE_FORMATION af ON af.ID = g.ID_ANNEE_FORMATION
			WHERE 
				af.NOM = ?
			`,
			[promotionName]
		);

		const studentList: studentList[] = [];

		for (const student of students) {
			const [attendanceData] = await pool.query<RowDataPacket[]>(
				`
				SELECT 
					COUNT(DISTINCT s.ID) AS TOTAL_SEANCES
				FROM 
					SEANCE s
				WHERE 
					s.ID_GROUPE = ?
				`,
				[student.ID_GROUPE]
			);

			const [absenceData] = await pool.query<RowDataPacket[]>(
				`
				SELECT 
					COUNT(DISTINCT a.ID) AS NOMBRE_ABSENCES
				FROM 
					ABSENCE a
				WHERE 
					a.ID_ETUDIANT = ?
				`,
				[student.ID_ETUDIANT]
			);

			const [absenceSessionsData] = await pool.query<RowDataPacket[]>(
				`
				SELECT 
					COUNT(DISTINCT s.ID) AS NOMBRE_ABSENCES_SEANCES
				FROM 
					SEANCE s
					INNER JOIN GROUPE g ON g.ID = s.ID_GROUPE
					INNER JOIN ETUDIANT e ON e.ID_GROUPE = g.ID
					LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID
						AND s.DATE_SEANCE BETWEEN DATE(a.DEBUT_ABSENCE) AND DATE(a.FIN_ABSENCE)
				WHERE 
					e.ID = ?
					AND a.ID IS NOT NULL
				`,
				[student.ID_ETUDIANT]
			);

			const [latenessData] = await pool.query<RowDataPacket[]>(
				`
				SELECT 
					COUNT(DISTINCT r.ID) AS NOMBRE_RETARDS
				FROM 
					RETARD r
				WHERE 
					r.ID_ETUDIANT = ?
				`,
				[student.ID_ETUDIANT]
			);

			const totalSeances = attendanceData[0]?.TOTAL_SEANCES || 0;
			const nombreAbsences = absenceData[0]?.NOMBRE_ABSENCES || 0;
			const nombreAbsencesSeances = absenceSessionsData[0]?.NOMBRE_ABSENCES_SEANCES || 0;
			const nombreRetards = latenessData[0]?.NOMBRE_RETARDS || 0;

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

			const nameParts = student.ETUDIANT.split(' ');
			const firstName = nameParts[0];
			const lastName = nameParts.slice(1).join(' ') || '';

			studentList.push({
				id: student.ID_UTILISATEUR,
				name: firstName,
				lastName: lastName,
				groupName: student.GROUPE,
				attendance: assiduitePourcent,
				nbAbs: nombreAbsences,
				nbRetard: nombreRetards,
				Statut: statut
			});
		}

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
