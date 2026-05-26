import { json } from '@sveltejs/kit';
import ical from 'node-ical';
import { GROUPS } from '$lib/data/groups';

type ICalEvent = {
	type: 'VEVENT';
	summary?: string;
	start?: Date;
	end?: Date;
	location?: string;
	description?: string;
};

export async function GET({ params }) {
	const group = decodeURIComponent(params.group);

	const groups = GROUPS.filter((g) => g.name.startsWith(group));

	const groupInfo = groups.find(
		(g) => g.name === group
	);

	if (!groupInfo) {
		return json(
			{
				error: 'Groupe introuvable'
			},
			{ status: 404 }
		);
	}

	const url =
		'https://edt.univ-lyon1.fr/jsp/custom/modules/plannings/anonymous_cal.jsp' +
		`?resources=${groupInfo.id}` +
		'&projectId=1' +
		'&calType=ical' +
		'&firstDate=2025-08-18' +
		'&lastDate=2026-08-01';

	try {
		const data = await ical.async.fromURL(url);

		const events = [];

		for (const event of Object.values(data) as ICalEvent[]) {
			if (!event || event.type !== 'VEVENT') continue;

			events.push({
				title: event.summary ?? 'Cours',
				start: event.start,
				end: event.end,
				location: event.location ?? '',
				description: event.description ?? ''
			});
		}

		return json({
			group,
			total: events.length,
			events
		});
	} catch (err) {
		return json(
			{
				error: 'Erreur récupération EDT',
				details: String(err)
			},
			{ status: 500 }
		);
	}
}