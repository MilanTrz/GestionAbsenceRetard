import pool from '$lib/server/db';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ locals }) => {
	if (!locals.user) {
		return new Response(JSON.stringify({ user: null }), {
			status: 200,
			headers: { 'Content-Type': 'application/json' }
		});
	}

	const userId = Number(locals.user.id);
	const [rows_id] = (await pool.query(
		'SELECT ID, PRENOM, NOM, TELEPHONE, EMAIL_UNIVERSITAIRE, ROLES FROM UTILISATEUR WHERE ID = ?',
		[userId]
	)) as [
		Array<{
			ID: number;
			PRENOM: string;
			NOM: string;
			TELEPHONE: string;
			EMAIL_UNIVERSITAIRE: string;
			ROLES: string;
		}>,
		unknown
	];

	if (rows_id.length === 0) {
		return new Response(JSON.stringify({ user: null }), {
			status: 200,
			headers: { 'Content-Type': 'application/json' }
		});
	}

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

	const user = rows_id[0];
	const userStudentClass =
		rows_group_formation.length === 0
			? 'Pas un etudiant'
			: `${rows_group_formation[0].NOMGROUPE} ${rows_group_formation[0].NOMFORMATION}`;

	return new Response(
		JSON.stringify({
			user: {
				userId: user.ID,
				userName: `${user.PRENOM} ${user.NOM}`,
				userEmail: user.EMAIL_UNIVERSITAIRE,
				userStudentClass,
				userPhoneNumber: user.TELEPHONE,
				userRole: user.ROLES
			}
		}),
		{
			status: 200,
			headers: { 'Content-Type': 'application/json' }
		}
	);
};
