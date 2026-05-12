import { createObjectCsvWriter } from 'csv-writer';
import type { RequestEvent, RequestHandler } from './$types';
import { logWithUser } from '$lib/server/logger';

export const GET: RequestHandler = async ({ url, ...event }: RequestEvent) => {
	const type = url.searchParams.get('type');
	let headers = [];

	if (type === 'users') {
		headers = [
			{ id: 'id', title: 'ID' },
			{ id: 'prenom', title: 'Prenom' },
			{ id: 'nom', title: 'Nom' },
			{ id: 'email', title: 'Email' },
			{ id: 'telephone', title: 'Telephone' },
			{ id: 'groupe', title: 'Groupe' },
			{ id: 'formation', title: 'Formation' },
			{ id: 'role', title: 'Role' },
			{ id: 'domaine', title: 'Domaine' },
			{ id: 'en_alternance', title: 'En_Alternance' }
		];
	} else if (type === 'absences') {
		headers = [
			{ id: 'id_etudiant', title: 'ID_Etudiant' },
			{ id: 'id_seance', title: 'ID_Seance' },
			{ id: 'motif', title: 'Motif' },
			{ id: 'type_absence', title: 'Type_Absence' },
			{ id: 'date_saisie', title: 'Date_Saisie' },
			{ id: 'saisi_par', title: 'Saisi_Par' }
		];
	} else if (type === 'retards') {
		headers = [
			{ id: 'id_etudiant', title: 'ID_Etudiant' },
			{ id: 'id_seance', title: 'ID_Seance' },
			{ id: 'motif', title: 'Motif' },
			{ id: 'date_saisie', title: 'Date_Saisie' },
			{ id: 'saisi_par', title: 'Saisi_Par' }
		];
	} else {
		logWithUser(event as RequestEvent, 'error', `Invalid export type requested: ${type}`);
		return new Response('Type invalide', { status: 400 });
	}

	const csvWriter = createObjectCsvWriter({
		path: 'src/lib/csvexport/template.csv',
		header: headers
	});

	await csvWriter.writeRecords([]);

	const fs = await import('fs');
	const fileContent = fs.readFileSync('src/lib/csvexport/template.csv');
	logWithUser(
		event as RequestEvent,
		'info',
		`Template CSV generated successfully for type ${type}`
	);
	return new Response(fileContent, {
		headers: {
			'Content-Type': 'text/csv',
			'Content-Disposition': `attachment; filename="template_${type}.csv"`
		}
	});
};
