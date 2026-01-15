import type { RowDataPacket } from 'mysql2';
import pool from '$lib/server/db';

export async function POST({ request }) {
	const { yearsChoose } = await request.json();
	try {
		const [rowsAbandonment] = await pool.query<RowDataPacket[]>(
			`
			SELECT 
				
			`,
			[yearsChoose]
		);

		const [rowsSuccess] = await pool.query<RowDataPacket[]>(
			`
			SELECT 
				
			`,
			[yearsChoose]
		);

		const [rowsAbsence] = await pool.query<RowDataPacket[]>(
			`
			SELECT 
				
			`,
			[yearsChoose]
		);
		const [rowsLatenesses] = await pool.query<RowDataPacket[]>(
			`
			SELECT 
				
			`,
			[yearsChoose, yearsChoose]
		);
		console.log(rowsLatenesses, rowsAbandonment, rowsAbsence, rowsAbsence);
		return new Response(
			JSON.stringify({
				taux_abandon: rowsAbandonment,
				taux_reussite: rowsSuccess,
				taux_absence: rowsAbsence,
				taux_retard: rowsLatenesses
			}),
			{
				status: 200,
				headers: { 'Content-Type': 'application/json' }
			}
		);
	} catch (error) {
		const msg = error instanceof Error ? error.message : String(error);
		return new Response(JSON.stringify({ message: 'Erreur serveur. ' + msg }), {
			status: 500,
			headers: { 'Content-Type': 'application/json' }
		});
	}
}
