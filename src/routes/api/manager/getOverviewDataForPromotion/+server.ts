import pool from '$lib/server/db';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
export async function POST({request}: RequestEvent){
    const {promotionName} = await request.json();
    try{
        const [rowsTotalStudent] = await pool.query<RowDataPacket[]>(
            `
            SELECT COUNT(e.ID) AS nbStudent FROM ANNEE_FORMATION a JOIN GROUPE g on a.ID = g.ID_ANNEE_FORMATION JOIN ETUDIANT e on g.ID = e.ID_GROUPE WHERE a.NOM = ?
            `,
            [promotionName]
        )

        const [rowsTotalAlerte] = await pool.query<RowDataPacket[]>(
            `
            SELECT count(n.ID) AS nbAlerte FROM NOTIFICATION n JOIN ETUDIANT e on n.ID_ETUDIANT = e.ID JOIN GROUPE g on e.ID_GROUPE = g.ID JOIN ANNEE_FORMATION a on g.ID_ANNEE_FORMATION = a.ID WHERE a.NOM = ? AND n.TYPE = 'ALERTE'  AND REALISEE = 1
            `,
            [promotionName]
        )

        const [rowsTotalConvocation] = await pool.query<RowDataPacket[]>(
            `
            SELECT count(n.ID) AS nbConvocation FROM NOTIFICATION n JOIN ETUDIANT e on n.ID_ETUDIANT = e.ID JOIN GROUPE g on e.ID_GROUPE = g.ID JOIN ANNEE_FORMATION a on g.ID_ANNEE_FORMATION = a.ID WHERE n.TYPE = 'CONVOCATION' AND a.NOM = ?
            `,
            [promotionName]
        )   

        const [rowsAssiduiteMoyenne] = await pool.query<RowDataPacket[]>(
            `
            SELECT COUNT(abs.ID) as nb_absence FROM ABSENCE abs JOIN ETUDIANT e on abs.ID_ETUDIANT = e.ID JOIN GROUPE g on e.ID_GROUPE = g.ID JOIN ANNEE_FORMATION af on g.ID_ANNEE_FORMATION = af.ID WHERE af.NOM = ?
            `,
            [promotionName]
            
        )
        const totalStudents = rowsTotalStudent[0]?.nbStudent || 0;
        const totalAlertes = rowsTotalAlerte[0]?.nbAlerte || 0;
        const totalConvocations = rowsTotalConvocation[0]?.nbConvocation || 0;
        const totalAbsences = rowsAssiduiteMoyenne[0]?.nb_absence || 0;

        return new Response (JSON.stringify({
            totalStudents,
            totalAlertes,
            totalConvocations,
            totalAbsences
        }), {status: 200});
        
            
        

    }catch (error) {
		return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
			status: 500
		});
	}

}