import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import type { alertsGroupRow } from '$lib/models/alertsGroupRow';
<<<<<<< HEAD
/**
 * Fetches alerts for students in a specific promotion, categorizing them based on their absence patterns and justification timeliness.
 * @param {RequestEvent} event - The incoming request event containing the promotion name in the JSON body.
 * @return {Response} A response containing the list of alerts for students in the specified promotion, or an error message if the operation fails.
 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
 */
export async function POST({ request }: RequestEvent) {
=======
import { logWithUser } from '$lib/server/logger';
export async function POST({ request, ...event }: RequestEvent) {
>>>>>>> feature/logger
	const { promotionName } = await request.json();
	try {
		const [rowsAlertsByGroup] = await pool.query<RowDataPacket[]>(
			`
			SELECT DISTINCT u.ID, u.NOM as lastNameStudent, u.PRENOM as nameStudent, g.NOM as groupName, 
				   CASE 
					   WHEN COUNT(DISTINCT a.ID) >= 4 THEN 'Absences répétées'
					   WHEN SUM(CASE WHEN j.DATE_DEPOT > DATE_ADD(a.DATE_SAISIE, INTERVAL 5 DAY) THEN 1 ELSE 0 END) > 0 THEN 'Justification tardive'
					   ELSE 'Décrochage'
				   END as motif,
                   'CONVOCATION' as typeAlert
            FROM ETUDIANT e
            INNER JOIN UTILISATEUR u ON e.ID_UTILISATEUR = u.ID
            INNER JOIN GROUPE g ON e.ID_GROUPE = g.ID
            INNER JOIN ANNEE_FORMATION af ON g.ID_ANNEE_FORMATION = af.ID
            LEFT JOIN ABSENCE a ON e.ID = a.ID_ETUDIANT AND YEAR(a.DEBUT_ABSENCE) = YEAR(CURDATE())
            LEFT JOIN JUSTIFICATIF j ON a.ID = j.ID_ABSENCE
            WHERE af.NOM = ? AND e.ABANDON = 0
            GROUP BY e.ID, u.NOM, u.PRENOM, g.NOM, g.ID
				HAVING COUNT(DISTINCT a.ID) >= 4
					OR SUM(CASE WHEN j.DATE_DEPOT > DATE_ADD(a.DATE_SAISIE, INTERVAL 5 DAY) THEN 1 ELSE 0 END) > 0
            ORDER BY g.NOM, u.NOM, u.PRENOM
            `,
			[promotionName]
		);
		const alertsGroup: alertsGroupRow[] = rowsAlertsByGroup.map((r) => ({
			id: r.ID,
			name: r.nameStudent,
			lastName: r.lastNameStudent,
			groupName: r.groupName,
			motif: r.motif,
			typeAlert: r.typeAlert
		}));
		logWithUser(event as RequestEvent, 'info', `Alerts retrieved successfully for promotion ${promotionName} with ${alertsGroup.length} records.`);
		return new Response(JSON.stringify({ alertsGroup }), { status: 200 });
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error retrieving alerts for promotion ${promotionName}: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
