import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import type { convocationManagement } from '$lib/models/convocationManagement';
<<<<<<< HEAD
/**
 * Fetches convocation management data for students in a specific promotion, including their name, notification type, date, motif, status, and compte rendu.
 * @param {RequestEvent} event - The incoming request event containing the promotion name in the JSON body.
 * @return {Response} A response containing the list of convocation management data for students in the specified promotion, or an error message if the operation fails.
 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
 */
export async function POST({ request }: RequestEvent) {
=======
import { logWithUser } from '$lib/server/logger';
export async function POST({ request, ...event }: RequestEvent) {
>>>>>>> feature/logger
	const { promotionName } = await request.json();
	try {
		const [rows] = await pool.query<RowDataPacket[]>(
			`
                    SELECT 
            CONCAT(u.PRENOM, ' ', u.NOM) AS ETUDIANT,
            n.TYPE AS TYPE_NOTIFICATION,
            DATE_FORMAT(n.DATE_NOTIFICATION, '%Y-%m-%d') AS DATE_NOTIFICATION,
            n.MOTIF,
            CASE 
                WHEN n.REALISEE = 1 THEN 'Réalisée'
                WHEN n.REALISEE = 0 THEN 'En attente'
                ELSE 'En attente'
            END AS STATUT,
            n.COMPTE_RENDU
        FROM 
            NOTIFICATION n
            INNER JOIN ETUDIANT e ON e.ID = n.ID_ETUDIANT
            INNER JOIN UTILISATEUR u ON u.ID = e.ID_UTILISATEUR
            INNER JOIN GROUPE g ON g.ID = e.ID_GROUPE
            INNER JOIN ANNEE_FORMATION af ON af.ID = g.ID_ANNEE_FORMATION
        WHERE 
            af.NOM = ? AND n.TYPE = 'CONVOCATION'
        GROUP BY n.ID
        ORDER BY 
            n.DATE_NOTIFICATION DESC, u.NOM, u.PRENOM;
            `,
			[promotionName]
		);
		const convocationManagement: convocationManagement[] = rows.map((r) => {
			const nameParts = (r as RowDataPacket).ETUDIANT.split(' ');
			const firstName = nameParts[0];
			const lastName = nameParts.slice(1).join(' ') || '';
			return {
				name: firstName,
				lastName: lastName,
				date: (r as RowDataPacket).DATE_NOTIFICATION,
				send: (r as RowDataPacket).MOTIF,
				state: (r as RowDataPacket).STATUT
			};
		});
		logWithUser(event as RequestEvent, 'info', `Convocation management data retrieved successfully for promotion ${promotionName} with ${convocationManagement.length} records.`);
		return new Response(JSON.stringify({ convocationManagement }), {
			status: 200
		});
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error retrieving convocation management data for promotion ${promotionName}: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
