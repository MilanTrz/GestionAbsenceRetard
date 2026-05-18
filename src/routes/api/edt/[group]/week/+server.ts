import { json } from '@sveltejs/kit';
import ical from 'node-ical';

const BASE_URL =
	'https://edt.univ-lyon1.fr/jsp/custom/modules/plannings/anonymous_cal.jsp' +
	'?resources=6041&projectId=1&calType=ical';

function getWeekRange(date: Date) {
	const start = new Date(date);
	const day = start.getDay() || 7;
	start.setDate(start.getDate() - day + 1);

	const end = new Date(start);
	end.setDate(start.getDate() + 6);

	return { start, end };
}

function toDate(d: Date) {
	return d.toISOString().split('T')[0];
}

export async function GET() {
	const now = new Date();
	const { start, end } = getWeekRange(now);

	const url =
		`${BASE_URL}&firstDate=${toDate(start)}&lastDate=${toDate(end)}`;

	const data = await ical.async.fromURL(url);

	const events = Object.values(data)
		.filter((e: any) => e?.type === 'VEVENT')
		.map((e: any) => ({
			id: e.uid,
			summary: e.summary,
			start: e.start,
			end: e.end,
			location: e.location ?? null
		}))
		.sort((a, b) => a.start - b.start);

	return json({
		weekStart: start,
		weekEnd: end,
		events
	});
}