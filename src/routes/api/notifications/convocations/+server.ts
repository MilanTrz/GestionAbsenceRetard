import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';

export async function POST({ request }: RequestEvent) {
	const { userId, reasonConvocation, createdBy } = await request.json();
	try {
		const [studentRows] = await pool.query<RowDataPacket[]>(
			`SELECT ID FROM ETUDIANT WHERE ID_UTILISATEUR = ?`,
			[userId]
		);
		
		if (!studentRows || studentRows.length === 0) {
			return new Response(JSON.stringify({ message: 'Étudiant non trouvé' }), { status: 404 });
		}

		const studentId = (studentRows[0] as RowDataPacket).ID as number;

		await pool.query(
			`
            INSERT INTO NOTIFICATION (ID_ETUDIANT, CREER_PAR, DATE_NOTIFICATION, MOTIF, REALISEE, COMPTE_RENDU, TYPE)
            VALUES (?, ?, NOW(), ?, 0, '', 'CONVOCATION')
            `,
			[studentId, createdBy, reasonConvocation]
		);
		return new Response(JSON.stringify({ message: 'Convocation créée' }), { status: 200 });
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
