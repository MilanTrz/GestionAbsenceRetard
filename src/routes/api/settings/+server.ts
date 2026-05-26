import pool from '$lib/server/db.js';
import { logWithUser } from '$lib/server/logger';
import type { SettingsPayload, SettingsRow } from '$lib/types/settings';
import type { RequestEvent } from '@sveltejs/kit';


export async function GET({ ...event }: RequestEvent) {
	try {
		const [rows] = await pool.query<SettingsRow[]>(
			'SELECT SEUILALERTE, DELAISJUSTIFICATION, SEUILABSENCE FROM PARAMETRES'
		);
		const settings = rows[0];
		logWithUser(
			event as RequestEvent,
			'info',
			`Settings retrieved successfully with alertDelay: ${settings.SEUILALERTE}, justificationDeadline: ${settings.DELAISJUSTIFICATION}, delayThreshold: ${settings.SEUILABSENCE}.`
		);
		return new Response(
			JSON.stringify({
				alertDelay: settings.SEUILALERTE,
				justificationDeadline: settings.DELAISJUSTIFICATION,
				delayThreshold: settings.SEUILABSENCE
			}),
			{ status: 200 }
		);
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error retrieving settings: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}


export async function PUT({ request, ...event }: RequestEvent) {
	const { alertDelay, justificationDeadline, delayThreshold } = (await request.json()) as SettingsPayload;
	try {
		await pool.query(
			`UPDATE PARAMETRES
         SET SEUILALERTE = ?,
             DELAISJUSTIFICATION = ?,
             SEUILABSENCE = ?`,
			[alertDelay, justificationDeadline, delayThreshold]
		);
		logWithUser(
			event as RequestEvent,
			'info',
			`Settings updated successfully with alertDelay: ${alertDelay}, justificationDeadline: ${justificationDeadline}, delayThreshold: ${delayThreshold}.`
		);
		return new Response(
			JSON.stringify({
				message: 'Update avec succès'
			}),
			{ status: 201 }
		);
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error updating settings: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
