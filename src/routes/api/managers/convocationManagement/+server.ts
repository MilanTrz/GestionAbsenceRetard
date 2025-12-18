import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import type { convocationManagement } from '$lib/models/convocationManagement';
export async function POST({ request }: RequestEvent) {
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
                WHEN n.REALISEE = 1 THEN 'Envoyée'
                WHEN n.REALISEE = 0 AND n.DATE_NOTIFICATION < CURDATE() THEN 'Réglée'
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
            af.ID = ?  -- L'ID de ta promotion, oh !
            AND (g.ID = ? OR ? IS NULL)  -- Filtre groupe optionnel
        ORDER BY 
            n.DATE_NOTIFICATION DESC, u.NOM, u.PRENOM;
            `,
			[promotionName]
		);
		const convocationManagement: convocationManagement[] = rows.map((r) => ({
			name: r.ETUDIANT,
			lastName: r.ETUDIANT,
			date: r.DATE_NOTIFICATION,
			send: r.TYPE_NOTIFICATION,
			state: r.STATUT
		}));
		return new Response(JSON.stringify(convocationManagement), {
			status: 200
		});
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
