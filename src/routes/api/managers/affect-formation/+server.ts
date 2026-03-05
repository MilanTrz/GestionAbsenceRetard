import pool from '$lib/server/db.js';
<<<<<<< HEAD
/**
 * Affect a formation to a manager for a specific year level and class name.
 * @param {Request} request - The incoming request containing the manager's ID, class name, year level, and formation ID in the JSON body.
 * @returns {Response} A response indicating the success or failure of the operation.
 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
 */

export async function POST({ request }) {
=======
import { logWithUser } from '$lib/server/logger';
import type { RequestEvent } from './$types';
export async function POST({ request, ...event }: RequestEvent) {
>>>>>>> feature/logger
	const { managerId, className, yearLevel, formationId } = await request.json();
	const univYear = getAnneeUniversitaire();
	try {
		await pool.query(
			'INSERT INTO ANNEE_FORMATION (ID_FORMATION,NUMERO_ANNEE,NOM,ANNEE_UNIVERSITAIRE,ID_RESPONSABLE_ANNEE) VALUES (?,?,?,?,?)',
			[formationId, yearLevel, className, univYear, managerId]
		);
		logWithUser(event as RequestEvent, 'info', `Manager with ID ${managerId} assigned to class ${className} for formation ${formationId} successfully.`);
		return new Response(
			JSON.stringify({
				message: 'Affectation avec succès'
			}),
			{ status: 201 }
		);
	} catch (error) {
		logWithUser(event as RequestEvent, 'error', `Error assigning manager to class: ${error}`);
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}
}
const getAnneeUniversitaire = (): string => {
	const date = new Date();
	const annee = date.getFullYear();
	const mois = date.getMonth();
	const debut = mois >= 8 ? annee : annee - 1;
	return `${debut}-${debut + 1}`;
};
