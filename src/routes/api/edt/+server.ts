import { json } from '@sveltejs/kit';
import ical from 'node-ical';

const ADE_URL =
	'https://edt.univ-lyon1.fr/jsp/custom/modules/plannings/anonymous_cal.jsp?resources=6041&projectId=1&calType=ical&firstDate=2025-08-18&lastDate=2026-08-01';

export async function GET() {
	try {
		const data = await ical.async.fromURL(ADE_URL);

		const classes = new Set<string>();

		for (const event of Object.values(data)) {
			if (event.type !== 'VEVENT') continue;

			// Exemple :
			// "BUT2 INFO TD1 - SAE DEV WEB"
			const summary = event.summary ?? '';

			// On découpe avant le premier tiret
			const group = summary.split('-')[0]?.trim();

			if (group) {
				classes.add(group);
			}
		}

		return json({
			classes: Array.from(classes).sort()
		});
	} catch (error) {
		console.error(error);

		return json(
			{
				error: 'Impossible de récupérer l’EDT'
			},
			{
				status: 500
			}
		);
	}
}