import pool from '$lib/server/db.js';
import type { exportUser } from '$lib/models/exportUser.js';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import { createObjectCsvStringifier } from 'csv-writer';
import { logWithUser } from '$lib/server/logger';

export async function POST({ request, ...event }: RequestEvent) {
	try {
		const body = await request.json();
		const formation = body.formation || '';

		let studentQuery = `SELECT 
				u.ID, u.PRENOM, u.NOM, 
				e.ID AS ID_ETUDIANT,
				g.ID AS ID_GROUPE,
				g.NOM AS NOM_GROUPE, 
				f.NOM AS NOM_FORMATION
			FROM UTILISATEUR u
			INNER JOIN ETUDIANT e ON u.ID = e.ID_UTILISATEUR
			LEFT JOIN GROUPE g ON e.ID_GROUPE = g.ID
			LEFT JOIN ANNEE_FORMATION af ON g.ID_ANNEE_FORMATION = af.ID
			LEFT JOIN FORMATION f ON af.ID_FORMATION = f.ID
			WHERE u.ROLES = 'ETUDIANT'`;
		const studentParams: string[] = [];

		if (formation) {
			studentQuery += ' AND f.NOM = ?';
			studentParams.push(formation);
		}

		studentQuery += ' ORDER BY f.NOM, g.NOM, u.NOM, u.PRENOM';

		const [students] = await pool.query<RowDataPacket[]>(studentQuery, studentParams);

		const [convocations] = await pool.query<RowDataPacket[]>(
			`SELECT ID_ETUDIANT, COUNT(ID) AS NBCONVOCATION
			FROM NOTIFICATION
			GROUP BY ID_ETUDIANT`
		);
		const convocMap = new Map(convocations.map((r) => [r.ID_ETUDIANT, r.NBCONVOCATION]));

		const [absences] = await pool.query<RowDataPacket[]>(
			`SELECT ID_ETUDIANT, COUNT(ID) AS NBABSENCE
			FROM ABSENCE
			GROUP BY ID_ETUDIANT`
		);
		const absenceMap = new Map(absences.map((r) => [r.ID_ETUDIANT, r.NBABSENCE]));

		const [retards] = await pool.query<RowDataPacket[]>(
			`SELECT ID_ETUDIANT, COUNT(ID) AS NBRETARD
			FROM RETARD
			GROUP BY ID_ETUDIANT`
		);
		const retardMap = new Map(retards.map((r) => [r.ID_ETUDIANT, r.NBRETARD]));

		const [seances] = await pool.query<RowDataPacket[]>(
			`SELECT ID_GROUPE, COUNT(ID) AS NBSEANCE
			FROM SEANCE
			GROUP BY ID_GROUPE`
		);
		const seanceMap = new Map(seances.map((r) => [r.ID_GROUPE, r.NBSEANCE]));

		const exportData: exportUser[] = students.map((row) => {
			const nbAbsence = absenceMap.get(row.ID_ETUDIANT) ?? 0;
			const nbRetard = retardMap.get(row.ID_ETUDIANT) ?? 0;
			const nbSeance = seanceMap.get(row.ID_GROUPE) ?? 0;
			const tauxAssiduite =
				nbSeance === 0
					? 100
					: Math.round(
							Math.max(0, Math.min(100, 100 * (1 - (nbAbsence + nbRetard) / nbSeance))) * 100
						) / 100;

			return {
				id: row.ID,
				prenom: row.PRENOM,
				nom: row.NOM,
				groupe: row.NOM_GROUPE,
				formation: row.NOM_FORMATION,
				nbConvocation: convocMap.get(row.ID_ETUDIANT) ?? 0,
				nbAbsence,
				nbRetard,
				tauxAssiduite
			};
		});

		const csvWriter = createObjectCsvStringifier({
			header: [
				{ id: 'id', title: 'ID' },
				{ id: 'prenom', title: 'Prenom' },
				{ id: 'nom', title: 'Nom' },
				{ id: 'groupe', title: 'Groupe' },
				{ id: 'formation', title: 'Formation' },
				{ id: 'nbConvocation', title: 'NbConvocation' },
				{ id: 'nbAbsence', title: 'NbAbsence' },
				{ id: 'nbRetard', title: 'NbRetard' },
				{ id: 'tauxAssiduite', title: 'TauxAssiduite' }
			]
		});

		const csvContent = csvWriter.getHeaderString() + csvWriter.stringifyRecords(exportData);
		logWithUser(event as RequestEvent, 'info', `CSV export generated successfully for formation ${formation}`);

		return new Response(csvContent, {
			status: 200,
			headers: {
				'Content-Type': 'text/csv; charset=utf-8',
				'Content-Disposition': 'attachment; filename="exported_users.csv"'
			}
		});
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error generating CSV export for users: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
