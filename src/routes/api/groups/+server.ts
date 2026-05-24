import pool from '$lib/server/db.js';
import type { RequestEvent } from '@sveltejs/kit';
import type { Group } from '$lib/models/Group';
import { logWithUser } from '$lib/server/logger';

export async function GET({ request, ...event }: RequestEvent) {
	try {
		const action = request.headers.get('X-Action');
		if (action === 'getAllGroups') {
			const [rowsGroup] = await pool.query(`SELECT ID, NOM FROM GROUPE`);
			const groupNames: Group[] = (rowsGroup as Array<{ ID: number; NOM: string }>).map((row) => ({
				id: row.ID,
				nom: row.NOM
			}));
			logWithUser(
				event as RequestEvent,
				'info',
				`Groups retrieved successfully: ${groupNames.length} groups found.`
			);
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
		logWithUser(
			event as RequestEvent,
			'info',
			`Groups retrieved successfully: ${groupNames.length} groups found.`
		);
		return new Response(
			JSON.stringify({
				message: 'Groupes récupérés avec succès',
				groups: groupNames
			}),
			{ status: 201 }
		);
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error retrieving groups: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
