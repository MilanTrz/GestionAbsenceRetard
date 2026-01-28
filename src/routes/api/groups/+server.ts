import pool from '$lib/server/db.js';
import type { RequestEvent } from '@sveltejs/kit';
import type { Group } from '$lib/models/Group';

export async function GET({ request }: RequestEvent) {
	try {
		const action = request.headers.get('X-Action');
		if (action === 'getAllGroups') {
			const [rowsGroup] = await pool.query(`SELECT ID, NOM FROM GROUPE`);
			const groupNames: Group[] = (rowsGroup as Array<{ ID: number; NOM: string }>).map((row) => ({
				id: row.ID,
				nom: row.NOM
			}));

			return new Response(
				JSON.stringify({
					message: 'Groupes récupérés avec succès',
					groups: groupNames
				}),
				{ status: 201 }
			);
		}
		const [rowsGroup] = await pool.query(`SELECT NOM FROM GROUPE`);
		const groupNames = (rowsGroup as Array<{ NOM: string }>).map((row) => row.NOM);

		return new Response(
			JSON.stringify({
				message: 'Groupes récupérés avec succès',
				groups: groupNames
			}),
			{ status: 201 }
		);
	} catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
