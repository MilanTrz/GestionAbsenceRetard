import pool from '$lib/server/db';
import bcrypt from 'bcryptjs';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from './$types';
import jwt from 'jsonwebtoken';
import { logWithUser } from '$lib/server/logger';

export async function POST(event: RequestEvent) {
	const { request, cookies } = event;
	const { idUser, passwordUser, isChecked } = await request.json();
	const SECRET = process.env.JWT_SECRET;
	try {
		let rows: RowDataPacket[];
		let userId: string = '';

		if (idUser.includes('.')) {
			let identifiant = idUser;
			if (idUser.includes('@')) {
				identifiant = idUser.split('@')[0];
			}
			const [prenom, nom] = identifiant.split('.');
			const [queryRows] = await pool.query<RowDataPacket[]>(
				'SELECT ID,MOT_DE_PASSE FROM UTILISATEUR WHERE LOWER(PRENOM) = LOWER(?) AND LOWER(NOM) = LOWER(?)',
				[prenom, nom]
			);
			rows = queryRows;
			if (queryRows.length > 0) {
				userId = queryRows[0].ID;
			}
		} else {
			const [queryRows] = await pool.query<RowDataPacket[]>(
				'SELECT ID,MOT_DE_PASSE FROM UTILISATEUR WHERE ID = ?',
				[idUser]
			);
			rows = queryRows;
			userId = idUser;
		}

		if (rows.length == 0) {
			logWithUser(
				event as RequestEvent,
				'warn',
				`Login attempt with non-existent account: ${idUser}`
			);
			return new Response(JSON.stringify({ message: "Le compte n'exsite pas" }), { status: 400 });
		}

		const hashedPasswordFromBD = rows[0].MOT_DE_PASSE;
		if (!(await bcrypt.compare(passwordUser, hashedPasswordFromBD))) {
			logWithUser(event, 'warn', `Failed login attempt for user ID ${userId}: Incorrect password`);
			return new Response(JSON.stringify({ message: "Le mdp n'est pas lié au compte" }), {
				status: 400
			});
		}

		const [rows_id] = (await pool.query(
			'SELECT ID, PRENOM,NOM, TELEPHONE,EMAIL_UNIVERSITAIRE,ROLES FROM UTILISATEUR WHERE ID = ? ',
			[userId]
		)) as [
			Array<{
				ID: string;
				PRENOM: string;
				NOM: string;
				TELEPHONE: string;
				EMAIL_UNIVERSITAIRE: string;
				ROLES: string;
			}>,
			unknown
		];

		const [rows_group_formation] = (await pool.query(
			`SELECT 
				g.NOM as NOMGROUPE, 
				af.NOM as NOMFORMATION 
			FROM GROUPE g 
			INNER JOIN ANNEE_FORMATION af ON af.ID = g.ID_ANNEE_FORMATION 
			INNER JOIN ETUDIANT e ON e.ID_GROUPE = g.ID 
			WHERE e.ID_UTILISATEUR = ?`,
			[userId]
		)) as [Array<{ NOMGROUPE: string; NOMFORMATION: string }>, unknown];

		const userName = rows_id[0].PRENOM + ' ' + rows_id[0].NOM;
		const userEmail = rows_id[0].EMAIL_UNIVERSITAIRE;
		let userStudentClass = '';
		if (rows_group_formation.length === 0) {
			userStudentClass = 'Pas un etudiant';
		} else {
			userStudentClass =
				rows_group_formation[0].NOMGROUPE + ' ' + rows_group_formation[0].NOMFORMATION;
		}
		const userPhoneNumber = rows_id[0].TELEPHONE;
		const userRole = rows_id[0].ROLES;

		if (!SECRET) {
			logWithUser(event, 'error', 'JWT_SECRET is not configured');
			return new Response(JSON.stringify({ message: 'Configuration serveur invalide.' }), {
				status: 500
			});
		}

		const token = jwt.sign({ id: userId, userRole: userRole }, SECRET, { expiresIn: '7d' });
		const cookieOptions: Parameters<typeof cookies.set>[2] = {
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'lax',
			path: '/'
		};

		if (isChecked) {
			cookieOptions.maxAge = 60 * 60 * 24 * 7;
		}

		cookies.set('session', token, cookieOptions);
		logWithUser(event, 'info', `User ${userName} logged in.`);
		return new Response(
			JSON.stringify({
				message: 'Connexion établie. Redirection...',
				userId,
				userName,
				userEmail,
				userStudentClass,
				userPhoneNumber,
				userRole
			}),
			{ status: 201 }
		);
	} catch (error) {
		logWithUser(event, 'error', `Login error: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
