import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
<<<<<<< HEAD
import {sendMail} from '$lib/utils/send-mail';
/**
 * Creates a convocation for a student, sends an email notification to the student, and inserts a notification record into the database.
 * @param {RequestEvent} event - The incoming request event containing the user ID, reason for convocation, creator's ID, and date of convocation in the JSON body.
 * @return {Response} A response indicating the success or failure of the convocation creation, along with an appropriate message.
 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
 */
export async function POST({ request }: RequestEvent) {
	const { userId, reasonConvocation, createdBy, dateConvocation } = await request.json();
=======
import { logWithUser } from '$lib/server/logger';
export async function POST({ request, ...event }: RequestEvent) {
	const { userId, reasonConvocation, createdBy } = await request.json();
>>>>>>> feature/logger
	try {
		const [studentRows] = await pool.query<RowDataPacket[]>(
			`SELECT ID, EMAIL_UNIVERSITAIRE FROM ETUDIANT WHERE ID_UTILISATEUR = ?`,
			[userId]
		);

		if (!studentRows || studentRows.length === 0) {
			return new Response(JSON.stringify({ message: 'Étudiant non trouvé' }), { status: 404 });
		}

		const studentId = (studentRows[0] as RowDataPacket).ID as number;
		const userEmail = studentRows[0].EMAIL_UNIVERSITAIRE;

		try {
			await sendMail({
				toEmail: userEmail,
				text: `Vous avez une nouvelle convocation pour le ${dateConvocation}.`,
				subject: 'Convocation'
			});
		} catch (mailError) {
			console.error('Erreur envoi email convocation', mailError);
		}
		await pool.query(
			`
            INSERT INTO NOTIFICATION (ID_ETUDIANT, CREER_PAR, DATE_NOTIFICATION, MOTIF, REALISEE, COMPTE_RENDU, TYPE)
            VALUES (?, ?, NOW(), ?, 0, '', 'CONVOCATION')
            `,
			[studentId, createdBy, reasonConvocation]
		);
		logWithUser(event as RequestEvent, 'info', `Convocation created successfully for student ID ${studentId} by user ID ${createdBy}. Reason: ${reasonConvocation}`);
		return new Response(JSON.stringify({ message: 'Convocation créée' }), { status: 200 });
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error creating convocation for student ID ${userId} by user ID ${createdBy}: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
