<script lang="ts">
	
	type Group = {
		name: string;
		id: number;
	};

	let selectedGroup = '';
	let events: any[] = [];

	let loading = false;
	let error = '';

	export const GROUPS = [
	{ name: 'BUT3 AGED', id: 6048 },
	{ name: 'BUT3 DACS', id: 6136 },
	{ name: 'BUT3 RA1', id: 6159 },
	{ name: 'BUT3 RA1A', id: 6161 },
	{ name: 'BUT3 RA1B', id: 6163 },
	{ name: 'BUT3 RA2', id: 6160 },
	{ name: 'BUT3 RA2A', id: 6165 },
	{ name: 'BUT3 RA2B', id: 6168 },
	{ name: 'BUT3 RA3', id: 14043 },
	{ name: 'BUT3 RA3A', id: 14059 },
	{ name: 'BUT3 RA3B', id: 14064 }
];

	async function loadGroup(groupName: string) {
		selectedGroup = groupName;

		loading = true;
		error = '';
		events = [];

		try {
			const res = await fetch(`/api/edt/${encodeURIComponent(groupName)}`);
			const data = await res.json();

			if (!res.ok) {
				error = data.error ?? 'Erreur';
				return;
			}

			events = data.events ?? [];
		} catch (e: any) {
			error = String(e);
		} finally {
			loading = false;
		}
	}

	function formatDate(date: string) {
		return new Date(date).toLocaleString('fr-FR', {
			dateStyle: 'short',
			timeStyle: 'short'
		});
	}

	
</script>
<div class="grid grid-cols-[260px_1fr] gap-6">

	<!-- SIDEBAR GROUPES -->
	<div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
		<h2 class="mb-4 text-lg font-semibold text-slate-900">
			Groupes
		</h2>

		{#if GROUPS.length === 0}
			<p class="text-sm text-slate-500">Chargement...</p>
		{:else}
			<div class="space-y-2">
				{#each GROUPS as group}
					<button
						class="w-full rounded-lg border px-3 py-2 text-left text-sm transition hover:bg-slate-100"
						class:bg-indigo-100={selectedGroup === group.name}
						on:click={() => loadGroup(group.name)}
					>
						{group.name}
					</button>
				{/each}
			</div>
		{/if}
	</div>

	<!-- EDT -->
	<div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

		{#if !selectedGroup}
			<p class="text-sm text-slate-500">
				Sélectionne un groupe.
			</p>

		{:else if loading}
			<p class="text-sm text-slate-500">
				Chargement...
			</p>

		{:else if error}
			<p class="text-sm text-red-600">
				{error}
			</p>

		{:else}
			<div class="mb-4">
				<h2 class="text-xl font-semibold text-slate-900">
					{selectedGroup}
				</h2>

				<p class="text-sm text-slate-500">
					{events.length} cours
				</p>
			</div>

			<div class="space-y-3">
				{#each events as event}
					<div class="rounded-xl border border-slate-200 p-4">
						<div class="font-medium text-slate-900">
							{event.title}
						</div>

						<div class="mt-1 text-sm text-slate-500">
							{formatDate(event.start)}
						</div>

						<div class="text-sm text-slate-500">
							Salle : {event.location}
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>