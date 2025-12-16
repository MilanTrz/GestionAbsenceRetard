import pool from '$lib/server/db.js';

export async function POST({ request }) {
	const { managerId, className, yearLevel, formationId } = await request.json();
	const univYear = getAnneeUniversitaire();
	try {
		await pool.query(
			'INSERT INTO ANNEE_FORMATION (ID_FORMATION,NUMERO_ANNEE,NOM,ANNEE_UNIVERSITAIRE,ID_RESPONSABLE_ANNEE) VALUES (?,?,?,?,?)',
			[formationId, yearLevel, className, univYear, managerId]
		);
		return new Response(
			JSON.stringify({
				message: 'Affectation avec succès'
			}),
			{ status: 201 }
		);
	} catch (error) {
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
