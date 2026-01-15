import pool from '$lib/server/db.js';
import type { exportUser } from '$lib/models/exportUser.js';
import type { RowDataPacket } from 'mysql2';
import { createObjectCsvWriter } from 'csv-writer';
export async function POST({ request }) {
	const { group, startDate, endDate } = await request.json();
	try {
		const [rows_data] = await pool.query<RowDataPacket[]>(
			`
          SELECT 
            u.ID, 
                u.PRENOM, 
                u.NOM, 
                g.NOM AS NOM_GROUPE, 
                f.NOM AS NOM_FORMATION, 
                COUNT(DISTINCT n.ID) AS NBCONVOCATION, 
                COUNT(DISTINCT abs.ID) AS NBABSENCE, 
                COUNT(DISTINCT ret.ID) AS NBRETARD,
                ROUND(100 -(COUNT(DISTINCT abs.ID) / NULLIF(COUNT(DISTINCT s.ID), 0)), 2) AS TAUX_ASSIDUITE
            FROM UTILISATEUR u
            INNER JOIN ETUDIANT e ON u.ID = e.ID_UTILISATEUR
            LEFT JOIN GROUPE g ON e.ID_GROUPE = g.ID
            LEFT JOIN ANNEE_FORMATION af ON g.ID_ANNEE_FORMATION = af.ID
            LEFT JOIN FORMATION f ON af.ID_FORMATION = f.ID
            LEFT JOIN NOTIFICATION n ON e.ID = n.ID_ETUDIANT
            LEFT JOIN ABSENCE abs ON e.ID = abs.ID_ETUDIANT
            LEFT JOIN RETARD ret ON e.ID = ret.ID_ETUDIANT
            LEFT JOIN SEANCE s ON g.ID = s.ID_GROUPE
            WHERE u.ROLES = 'ETUDIANT'
            GROUP BY u.ID, u.PRENOM, u.NOM, g.NOM, f.NOM
            `,
			[group, startDate, endDate]
		);

		const exportData: exportUser[] = rows_data.map((row) => ({
			id: row.ID,
			prenom: row.PRENOM,
			nom: row.NOM,
			groupe: row.NOM_GROUPE,
			formation: row.NOM_FORMATION,
			nbConvocation: row.NBCONVOCATION,
			nbAbsence: row.NBABSENCE,
			nbRetard: row.NBRETARD,
			tauxAssiduite: row.TAUX_ASSIDUITE
		}));
		const csvWriter = createObjectCsvWriter({
			path: 'src/lib/csvexport/exported_users.csv',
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
		await csvWriter.writeRecords(exportData);
		return new Response(JSON.stringify({ message: 'Export successful' }), {
			status: 200,
			headers: { 'Content-Type': 'application/json' }
		});
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
