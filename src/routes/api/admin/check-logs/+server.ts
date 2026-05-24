import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

type LogFile = {
	date: string;
	filename: string;
	content: string;
	lines: string[];
};

const LOGS_DIRECTORY = path.join(process.cwd(), 'logs');

function formatDate(date: Date) {
	return new Intl.DateTimeFormat('fr-FR', {
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit'
	}).format(date);
}

export const GET: RequestHandler = async () => {
	try {
		const entries = await readdir(LOGS_DIRECTORY, { withFileTypes: true });
		const logFiles = await Promise.all(
			entries
				.filter((entry) => entry.isFile() && entry.name.endsWith('.log'))
				.map(async (entry) => {
					const filePath = path.join(LOGS_DIRECTORY, entry.name);
					const [fileStats, fileContent] = await Promise.all([
						stat(filePath),
						readFile(filePath, 'utf-8')
					]);

					return {
						date: formatDate(fileStats.mtime),
						filename: entry.name,
						content: fileContent,
						lines: fileContent.split(/\r?\n/)
					} satisfies LogFile;
				})
		);

		logFiles.sort((left, right) => right.filename.localeCompare(left.filename));

		return json({ logs: logFiles });
	} catch (error) {
		const message = error instanceof Error ? error.message : 'Erreur lors de la lecture des logs';
		return json({ logs: [], message }, { status: 500 });
	}
};