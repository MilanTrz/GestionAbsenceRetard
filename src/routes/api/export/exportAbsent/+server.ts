import pool from '$lib/server/db.js';
import type { RowDataPacket } from 'mysql2';
import type { RequestEvent } from '@sveltejs/kit';
import ExcelJS from 'exceljs';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

function normalizeBooleanToNumber(value: unknown): 0 | 1 {
    if (Buffer.isBuffer(value)) {
        return value[0] === 1 ? 1 : 0;
    }

    if (typeof value === 'string') {
        const normalized = value.trim();
        if (normalized === '1' || normalized.toLowerCase() === 'true') {
            return 1;
        }
        if (normalized === '0' || normalized.toLowerCase() === 'false') {
            return 0;
        }

        try {
            const parsed = JSON.parse(normalized) as { type?: string; data?: unknown };
            if (parsed?.type === 'Buffer' && Array.isArray(parsed.data) && parsed.data.length > 0) {
                return parsed.data[0] === 1 ? 1 : 0;
            }
        } catch {
            return 0;
        }
    }

    if (typeof value === 'number') {
        return value === 1 ? 1 : 0;
    }

    if (typeof value === 'boolean') {
        return value ? 1 : 0;
    }

    if (Array.isArray(value) && value.length > 0) {
        const first = value[0];
        return first === 1 ? 1 : 0;
    }

    if (value && typeof value === 'object') {
        const maybeBufferLike = value as { type?: string; data?: unknown };
        if (
            maybeBufferLike.type === 'Buffer' &&
            Array.isArray(maybeBufferLike.data) &&
            maybeBufferLike.data.length > 0
        ) {
            return maybeBufferLike.data[0] === 1 ? 1 : 0;
        }
    }

    return 0;
}

export async function GET(event: RequestEvent) {
    try {
        const mode = event.url.searchParams.get('mode') ?? 'download';
        const [rows] = await pool.query<RowDataPacket[]>(`
            SELECT
                a.ID,
                a.ID_ETUDIANT,
                CASE WHEN a.JUSTIFIEE = b'1' THEN 1 ELSE 0 END AS JUSTIFIEE,
                a.MOTIF,
                a.SAISIE_PAR,
                a.DEBUT_ABSENCE,
                a.FIN_ABSENCE,
                u.PRENOM,
                u.NOM
            FROM ABSENCE a
            INNER JOIN ETUDIANT e ON a.ID_ETUDIANT = e.ID
            INNER JOIN UTILISATEUR u ON e.ID_UTILISATEUR = u.ID
        `);

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Absences');

   
        worksheet.columns = [
            { header: 'ID', key: 'ID', width: 10 },
            { header: 'ID Étudiant', key: 'ID_ETUDIANT', width: 15 },
            { header: 'Justifiée', key: 'JUSTIFIEE', width: 12 },
            { header: 'Motif', key: 'MOTIF', width: 30 },
            { header: 'Saisi par', key: 'SAISIE_PAR', width: 20 },
            { header: 'Début Absence', key: 'DEBUT_ABSENCE', width: 20 },
            { header: 'Fin Absence', key: 'FIN_ABSENCE', width: 20 },
            { header: 'Prénom', key: 'PRENOM', width: 15 },
            { header: 'Nom', key: 'NOM', width: 15 }
        ];

     
        worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
        worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4472C4' } };

      
        rows.forEach((row) => {
            const justifiee = normalizeBooleanToNumber(row.JUSTIFIEE);
            worksheet.addRow({
                ID: row.ID,
                ID_ETUDIANT: row.ID_ETUDIANT,
                JUSTIFIEE: justifiee,
                MOTIF: row.MOTIF,
                SAISIE_PAR: row.SAISIE_PAR,
                DEBUT_ABSENCE: row.DEBUT_ABSENCE,
                FIN_ABSENCE: row.FIN_ABSENCE,
                PRENOM: row.PRENOM,
                NOM: row.NOM
            });
        });

       
        const buffer = await workbook.xlsx.writeBuffer();
        const fileName = 'absences.xlsx';
        const contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

        if (mode === 'link') {
            const exportsDir = path.resolve(process.cwd(), 'static', 'exports');
            await mkdir(exportsDir, { recursive: true });

            const filePath = path.resolve(exportsDir, fileName);
            const fileBuffer = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer as ArrayBuffer);
            await writeFile(filePath, fileBuffer);

            const publicPath = `/exports/${fileName}`;
            const publicUrl = `${event.url.origin}${publicPath}`;

            return new Response(
                JSON.stringify({
                    success: true,
                    mode: 'link',
                    fileName,
                    path: publicPath,
                    url: publicUrl
                }),
                {
                    status: 200,
                    headers: { 'Content-Type': 'application/json; charset=utf-8' }
                }
            );
        }


        return new Response(buffer, {
            status: 200,
            headers: {
                'Content-Type': contentType,
                'Content-Disposition': `attachment; filename="${fileName}"`
            }
        });
    } catch (error) {
        console.error(error);
        return new Response('Internal Server Error', { status: 500 });
    }
}