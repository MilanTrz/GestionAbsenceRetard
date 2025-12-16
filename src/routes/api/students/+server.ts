import type { RequestHandler } from './$types';
import pool from '$lib/server/db';

export const GET: RequestHandler = async () => {
	try {
		// Sélectionner uniquement les étudiants
		const [students]: any = await pool.query(`
			SELECT e.ID, u.PRENOM, u.NOM
			FROM ETUDIANT e
			JOIN UTILISATEUR u ON e.ID_UTILISATEUR = u.ID
			WHERE u.ROLES = 'ETUDIANT'
		`);

		const formatted = students.map((s: any) => ({
			id: s.ID,
			name: `${s.PRENOM} ${s.NOM}`
		}));

		return new Response(JSON.stringify(formatted), {
			headers: { 'Content-Type': 'application/json' }
		});
	} catch (error) {
		console.error('DB ERROR:', error);
		return new Response(JSON.stringify({ error: error.message }), {
			status: 500
		});
	}
};
