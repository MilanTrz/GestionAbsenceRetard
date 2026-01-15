import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import type { alertsGroupRow } from '$lib/models/alertsGroupRow';
export async function POST({ request }: RequestEvent) {
	const { promotionName } = await request.json();
	try {
		const [rowsAlertsByGroup] = await pool.query<RowDataPacket[]>(
			`
            SELECT u.NOM as lastNameStudent, u.PRENOM as nameStudent, g.NOM as groupName, n.MOTIF as motif, n.TYPE as typeAlert 
            FROM NOTIFICATION n
            INNER JOIN ETUDIANT e ON n.ID_ETUDIANT = e.ID
            INNER JOIN UTILISATEUR u ON e.ID_UTILISATEUR = u.ID
            INNER JOIN GROUPE g ON e.ID_GROUPE = g.ID
            INNER JOIN ANNEE_FORMATION a ON g.ID_ANNEE_FORMATION = a.ID
            WHERE a.NOM = ?
            GROUP BY n.ID, u.NOM, u.PRENOM, g.NOM, n.MOTIF, n.TYPE
            ORDER BY g.NOM
            `,
			[promotionName]
		);
		const alertsGroup: alertsGroupRow[] = rowsAlertsByGroup.map((r) => ({
			name: r.nameStudent,
			lastName: r.lastNameStudent,
			groupName: r.groupName,
			motif: r.motif,
			typeAlert: r.typeAlert
		}));
		return new Response(JSON.stringify({ alertsGroup }), { status: 200 });
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
