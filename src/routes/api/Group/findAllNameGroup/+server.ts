import pool from '$lib/server/db.js';

export async function GET() {
	try {
		const [rowsGroup] = await pool.query(
			`SELECT NOM FROM GROUPE`
		);
		const groupNames = (rowsGroup as Array<{NOM: string}>).map(row => row.NOM);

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