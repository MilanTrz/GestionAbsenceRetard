import type { Absence } from '$lib/types/absences.ts';
import pool from '$lib/server/db';
import Papa from 'papaparse';
export async function POST({ request }) {
    try {
        const { file } = await request.json();

        if (!file) {
            return new Response(JSON.stringify({ message: 'Aucun fichier fourni.' }), {
                status: 400
            });
        }
        const base64Data = file.split(',')[1];
        const csvContent = Buffer.from(base64Data, 'base64').toString('utf-8');

        const results = Papa.parse<Absence>(csvContent, {
            header: true,
            skipEmptyLines: true,
            transformHeader: (header: string) => header.trim()
        });

        if (results.errors.length > 0) {
            return new Response(
                JSON.stringify({
                    message: 'Erreur de parsing CSV.',
                    errors: results.errors
                }),
                {
                    status: 400
                }
            );
        }
        const absents: Absence[] = results.data;
        let insertedCount = 0;
        for (const absent of absents) {
            await pool.query(
                `INSERT INTO ABSENCE
                    (ID, ID_ETUDIANT, ID_SEANCE, TYPE_ABSENCE, DATE_SAISIE, SAISIE_PAR, MOTIF,IMPACT_EVALUATION) 
                    VALUES (?, ?, ?, ?, ?, ?, ?,?)`,
                [
                    absent.id,
                    absent.studentId || null,
                    absent.seanceId || null,
                    absent.type || null,
                    absent.date || null,
                    absent.enteredBy || null,
                    absent.reason || null,
                    absent.impactDs || null
                ]
            );
            insertedCount = insertedCount + 1;
        }
        return new Response(JSON.stringify({ message: 'Insertion avec succès' }), {
            status: 200
        });
    } catch (error) {
        return new Response(JSON.stringify({ message: 'Erreur serveur.' + error }), {
            status: 500
        });
    }
}
