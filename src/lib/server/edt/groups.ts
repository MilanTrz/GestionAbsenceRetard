export type Group = {
	name: string;
	id: number;
};

function extractGroups(raw: string): Group[] {
	const groups: Group[] = [];
	const seen = new Set<string>();

	const regex = /(BUT3\s[A-Z0-9]+)[\s\S]{0,300}?\b(\d{4,6})\b/g;

	let match;

	while ((match = regex.exec(raw)) !== null) {
		const name = match[1];
		const id = Number(match[2]);

		if (!name || !id) continue;
		if (id < 1000) continue;
		if (seen.has(String(id))) continue;

		seen.add(String(id));

		groups.push({ name, id });
	}

	return groups;
}

export async function fetchGroups(): Promise<Group[]> {
	try {
		const res = await fetch(
			'https://edt.univ-lyon1.fr/direct/gwtdirectplanning/CorePlanningServiceProxy'
		);

		const text = await res.text();

		return extractGroups(text);
	} catch (err) {
		console.error('[fetchGroups] error:', err);
		return [];
	}
}