import type { RowDataPacket } from 'mysql2';
import type { User } from '$lib/models/User';
import bcrypt from 'bcryptjs';
import pool from '$lib/server/db';
import type { RequestEvent } from '@sveltejs/kit';
import {sendMail} from '$lib/utils/send-mail';

export async function GET({ request }: RequestEvent) {
	try {
		const action = request.headers.get('X-Action');
		if (action === 'getAllStudents') {
			const [rows] = await pool.query<RowDataPacket[] & User[]>(
				"SELECT u.ID, u.PRENOM, u.NOM, u.MOT_DE_PASSE, u.TELEPHONE, u.EMAIL_UNIVERSITAIRE, u.ROLES FROM UTILISATEUR u  LEFT JOIN ETUDIANT e ON u.ID = e.ID_UTILISATEUR WHERE ROLES = 'ETUDIANT'"
			);
			if (rows.length == 0) {
				return new Response(JSON.stringify({ message: 'Table Vide' }), {
					status: 400
				});
			}
			const userTab: User[] = rows.map((u) => ({
				id: u.ID,
				name: u.PRENOM,
				lastName: u.NOM,
				password: u.MOT_DE_PASSE,
				phone: u.TELEPHONE,
				univEmail: u.EMAIL_UNIVERSITAIRE,
				role: u.ROLES
			}));
			return new Response(
				JSON.stringify({
					message: 'Étudiants récupérés avec succès',
					userTab
				})
			);
		}
		const [rows] = await pool.query<RowDataPacket[] & User[]>('SELECT * FROM UTILISATEUR');
		if (rows.length == 0) {
			return new Response(JSON.stringify({ message: 'Table Vide' }), {
				status: 400
			});
		}
		const userTab: User[] = rows.map((u) => ({
			id: u.ID,
			name: u.PRENOM,
			lastName: u.NOM,
			password: u.MOT_DE_PASSE,
			phone: u.TELEPHONE,
			univEmail: u.EMAIL_UNIVERSITAIRE,
			role: u.ROLES
		}));
		return new Response(
			JSON.stringify({
				message: 'Utilisateur récupérer avec succès',
				userTab
			})
		);
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}

export async function POST({ request }: RequestEvent) {
	const { data } = await request.json();
	const user: User = data;
	try {
		const [rows] = await pool.query<RowDataPacket[]>(
			'SELECT * FROM UTILISATEUR WHERE EMAIL_UNIVERSITAIRE = ?',
			[user.univEmail]
		);
		if (rows.length > 0) {
			return new Response(JSON.stringify({ message: 'Cet email est déjà utilisé.' }), {
				status: 400
			});
		}

		const hashedPassword = await bcrypt.hash(user.password, 10);

		await pool.query(
			'INSERT INTO UTILISATEUR (ID,PRENOM, NOM, MOT_DE_PASSE,TELEPHONE,EMAIL_UNIVERSITAIRE,ROLES) VALUES (?, ?, ?, ?, ?,?,?)',
			[user.id, user.name, user.lastName, hashedPassword, user.phone, user.univEmail, user.role]
		);
		try {
			await sendMail({
				toEmail: user.univEmail,
				text: 'Votre compte a été créé avec succès.',
				subject: 'Création de compte'
			});
		} catch (mailError) {
			console.error('Erreur envoi email création compte', mailError);
		}
		return new Response(
			JSON.stringify({
				message: 'Utilisateur créé avec succès. Redirection...'
			}),
			{ status: 201 }
		);
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
export async function DELETE({ url }: RequestEvent) {
	const userId = Number(url.searchParams.get('userId'));
	try {
		const [rows] = await pool.query<RowDataPacket[]>(
			'SELECT EMAIL_UNIVERSITAIRE FROM UTILISATEUR WHERE ID = ?',
			[userId]);
		const userEmail = rows[0].EMAIL_UNIVERSITAIRE;
		try {
			await sendMail({
				toEmail: userEmail,
				text: 'Votre compte a été supprimé.',
				subject: 'Suppression de compte'
			});
		} catch (mailError) {
			console.error('Erreur envoi email suppression compte', mailError);
		}
		await pool.query('DELETE FROM UTILISATEUR WHERE ID = ?', [userId]);
		return new Response(
			JSON.stringify({
				message: 'Utilisateur supprimé avec succès.'
			}),
			{ status: 200 }
		);
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
export async function PUT({ request }: RequestEvent) {
	const { data } = await request.json();
	const user: User = data;
	try {
		const updateQuery =
			'UPDATE UTILISATEUR SET PRENOM = ?, NOM = ?, TELEPHONE = ?, EMAIL_UNIVERSITAIRE = ?, ROLES = ? WHERE ID = ?';
		await pool.query(updateQuery, [
			user.name,
			user.lastName,
			user.phone,
			user.univEmail,
			user.role,
			user.id
		]);
		try {
			await sendMail({
				toEmail: user.univEmail,
				text: 'Votre compte a été mis à jour avec succès.',
				subject: 'Mise à jour de compte'
			});
		} catch (mailError) {
			console.error('Erreur envoi email mise à jour compte', mailError);
		}
		return new Response(
			JSON.stringify({
				message: 'Utilisateur mis à jour avec succès.'
			}),
			{ status: 200 }
		);
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
