import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import type { attendanceGroupRow } from '$lib/models/attendanceGroupRow';
export async function POST({ request }: RequestEvent) {
	const { promotionName } = await request.json();
	try {

		const [groups] = await pool.query<RowDataPacket[]>(
			`
			SELECT 
				g.ID AS ID_GROUPE,
				g.NOM AS NOM_GROUPE
			FROM GROUPE g
			INNER JOIN ANNEE_FORMATION af ON af.ID = g.ID_ANNEE_FORMATION
			WHERE af.NOM = ?
			`,
			[promotionName]
		);

		const attendanceGroup: attendanceGroupRow[] = [];

		for (const group of groups) {
		
			const [studentCount] = await pool.query<RowDataPacket[]>(
				`
				SELECT COUNT(DISTINCT e.ID) AS NOMBRE_ETUDIANTS
				FROM ETUDIANT e
				WHERE e.ID_GROUPE = ?
				`,
				[group.ID_GROUPE]
			);

	
			const [sessionCount] = await pool.query<RowDataPacket[]>(
				`
				SELECT COUNT(DISTINCT s.ID) AS NOMBRE_SEANCES
				FROM SEANCE s
				WHERE s.ID_GROUPE = ?
				`,
				[group.ID_GROUPE]
			);

			const [attendanceData] = await pool.query<RowDataPacket[]>(
				`
				SELECT 
					COUNT(DISTINCT CONCAT(e.ID, '-', s.ID)) AS TOTAL_PRESENCES,
					COUNT(DISTINCT CASE WHEN a.ID IS NOT NULL THEN CONCAT(e.ID, '-', s.ID) END) AS TOTAL_ABSENCES
				FROM 
					ETUDIANT e
					INNER JOIN SEANCE s ON s.ID_GROUPE = e.ID_GROUPE
					LEFT JOIN ABSENCE a ON a.ID_ETUDIANT = e.ID 
						AND s.DATE_SEANCE BETWEEN DATE(a.DEBUT_ABSENCE) AND DATE(a.FIN_ABSENCE)
				WHERE 
					e.ID_GROUPE = ?
				`,
				[group.ID_GROUPE]
			);

			const nbEtudiants = studentCount[0]?.NOMBRE_ETUDIANTS || 0;
			const nbSeances = sessionCount[0]?.NOMBRE_SEANCES || 0;
			const totalPresences = attendanceData[0]?.TOTAL_PRESENCES || 0;
			const totalAbsences = attendanceData[0]?.TOTAL_ABSENCES || 0;

			const tauxAssiduité = totalPresences > 0
				? Number((((totalPresences - totalAbsences) * 100) / totalPresences).toFixed(2))
				: 0;

			attendanceGroup.push({
				groupName: group.NOM_GROUPE,
				attendanceRate: tauxAssiduité,
				debug: {
					nbEtudiants,
					nbSeances,
					totalPresences,
					totalAbsences,
					calcul: `(${totalPresences} - ${totalAbsences}) * 100 / ${totalPresences} = ${tauxAssiduité}%`
				}
			});
		}
		attendanceGroup.sort((a, b) => b.attendanceRate - a.attendanceRate);

		return new Response(JSON.stringify({ attendanceGroup }), {
			status: 200
		});
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
