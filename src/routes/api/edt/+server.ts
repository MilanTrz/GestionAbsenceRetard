import { json } from '@sveltejs/kit';
import ical from 'node-ical';

const ADE_URL = 'https://edt.univ-lyon1.fr/jsp/custom/modules/plannings/anonymous_cal.jsp?resources=6041&projectId=1&calType=ical&firstDate=2025-08-18&lastDate=2026-08-01';

function extractGroup(event: any) {
	// priorité 1 : categories
	if (event.categories) {
		if (Array.isArray(event.categories)) return event.categories[0];
		return event.categories;
	}

	// priorité 2 : description
	if (event.description) {
		const match = event.description.match(/(TD\d+|TP\d+|CM\d+|BUT\d+)/);
		if (match) return match[0];
	}

	// priorité 3 : summary
	if (event.summary) {
		const match = event.summary.match(/(TD\d+|TP\d+|CM\d+|BUT\d+)/);
		if (match) return match[0];
	}

	return 'UNKNOWN';
}

export async function GET() {
	const data = (await ical.async.fromURL(ADE_URL)) as Record<string, any>;

	const groups = new Set<string>();

	for (const event of Object.values(data) as any[]) {
		if (event?.type !== 'VEVENT') continue;

		const group = extractGroup(event);

		if (group !== 'UNKNOWN') {
			groups.add(group);
		}
	}

	return json({
		groups: Array.from(groups).sort((left, right) => left.localeCompare(right))
	});
}