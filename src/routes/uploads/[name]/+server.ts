import { error } from '@sveltejs/kit';
import pool from '$lib/server/db';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { basename, extname, join, resolve } from 'node:path';
import { Readable } from 'node:stream';

const UPLOADS_DIR = resolve(process.cwd(), 'uploads');

function getRoles(roleValue: string) {
	return roleValue
		.split(',')
		.map((item) => item.trim().toUpperCase())
		.filter(Boolean);
}

const getContentType = (filename: string) => {
	const lower = filename.toLowerCase();

	if (lower.endsWith('.tar.gz') || lower.endsWith('.tgz') || extname(lower) === '.gz') {
		return 'application/gzip';
	}

	if (extname(lower) === '.zip') {
		return 'application/zip';
	}

	if (extname(lower) === '.pdf') {
		return 'application/pdf';
	}

	if (extname(lower) === '.jpg' || extname(lower) === '.jpeg') {
		return 'image/jpeg';
	}

	if (extname(lower) === '.png') {
		return 'image/png';
	}

	if (extname(lower) === '.doc') {
		return 'application/msword';
	}

	if (extname(lower) === '.docx') {
		return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
	}

	if (extname(lower) === '.csv') {
		return 'text/csv';
	}

	return 'application/octet-stream';
};

export const GET = async ({ params, locals }) => {
	const user = locals.user;
	const rawName = params.name;

	if (!rawName) {
		throw error(400, 'Missing file name');
	}

	const safeName = basename(rawName);
	if (safeName !== rawName) {
		throw error(400, 'Invalid file name');
	}

	if (!user) {
		throw error(401, 'Non authentifie');
	}

	const roles = getRoles(user.userRole);
	const canBypassOwnership = roles.includes('ADMINISTRATEUR') || roles.includes('SECRETAIRE');

	if (!canBypassOwnership) {
		if (!roles.includes('ETUDIANT')) {
			throw error(403, 'Acces refuse');
		}

		const fileUrl = `/uploads/${safeName}`;
		const [ownershipRows] = await pool.query(
			`
			SELECT 1
			FROM JUSTIFICATIF j
			JOIN ABSENCE a ON a.ID = j.ID_ABSENCE
			JOIN ETUDIANT e ON e.ID = a.ID_ETUDIANT
			WHERE j.FICHIER_URL = ?
				AND CAST(e.ID_UTILISATEUR AS UNSIGNED) = ?
			LIMIT 1
			`,
			[fileUrl, user.id]
		);

		if ((ownershipRows as unknown[]).length === 0) {
			throw error(403, 'Acces refuse');
		}
	}

	const filePath = join(UPLOADS_DIR, safeName);

	let fileStats;
	try {
		fileStats = await stat(filePath);
		if (!fileStats.isFile()) {
			throw error(404, 'File not found');
		}
	} catch {
		throw error(404, 'File not found');
	}

	const stream = createReadStream(filePath);

	return new Response(Readable.toWeb(stream) as ReadableStream, {
		headers: {
			'Content-Type': getContentType(safeName),
			'Content-Disposition': `inline; filename="${safeName}"`,
			'Content-Length': String(fileStats.size),
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
