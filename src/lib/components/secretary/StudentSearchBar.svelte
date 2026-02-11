<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	export let selectedClass: string = '';
	export let requireClass: boolean = false;

	const dispatch = createEventDispatcher<{
		selectStudent: { idEtudiant: string; name: string; classe?: string };
	}>();

	let searchQuery = '';
	let searchResults: any[] = [];
	let searchOpen = false;
	let searchTimer: any = null;
	let loading = false;

	async function searchStudents(query: string) {
		const q = query.trim();

		if (!q) {
			searchResults = [];
			searchOpen = false;
			return;
		}

		if (requireClass && !selectedClass) {
			searchResults = [];
			searchOpen = false;
			return;
		}

		loading = true;

		try {
			const res = await fetch('/secretary', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					search: q,
					classId: selectedClass || null
				})
			});

			if (!res.ok) {
				console.error('POST /secretary (search) failed', res.status);
				searchResults = [];
				searchOpen = true;
				return;
			}

			const data = await res.json();
			searchResults = data.studentSearchResults ?? [];
			searchOpen = true;
		} catch (err) {
			console.error(err);
			searchResults = [];
			searchOpen = true;
		} finally {
			loading = false;
		}
	}

	function onSearchInput() {
		clearTimeout(searchTimer);
		searchTimer = setTimeout(() => {
			searchStudents(searchQuery);
		}, 250);
	}

	function selectFromSearch(r: any) {
		searchOpen = false;
		searchQuery = '';
		searchResults = [];

		dispatch('selectStudent', {
			idEtudiant: String(r.idEtudiant),
			name: String(r.name ?? ''),
			classe: r.classe ? String(r.classe) : undefined
		});
	}

	function closeLater() {
		setTimeout(() => {
			searchOpen = false;
		}, 120);
	}
</script>

<div class="relative rounded-md border border-slate-200 bg-white p-3 shadow-sm">
	<label class="mb-1 block text-xs font-medium text-slate-600">Rechercher un etudiant</label>

	<input
		type="text"
		class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
		placeholder="Rechercher..."
		bind:value={searchQuery}
		on:input={onSearchInput}
		on:focus={() => (searchOpen = true)}
		on:blur={closeLater}
		disabled={requireClass && !selectedClass}
	/>

	{#if loading && searchQuery.trim().length > 0}
		<div class="mt-2 text-xs text-slate-500">Recherche...</div>
	{/if}

	{#if searchOpen && searchResults.length > 0}
		<div
			class="absolute left-3 right-3 top-[72px] z-10 max-h-60 overflow-auto rounded-md border border-slate-200 bg-white shadow-sm"
		>
			{#each searchResults as r (`${r.idEtudiant}-${r.idUtilisateur}`)}
				<button
					type="button"
					class="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
					on:mousedown={(e) => e.preventDefault()}
					on:click={() => selectFromSearch(r)}
				>
					<div class="font-medium text-slate-900">{r.name}</div>

					<div class="text-xs text-slate-500">
						idEtudiant: {r.idEtudiant} — idUtilisateur: {r.idUtilisateur}
						{#if r.classe}
							— {r.classe}
							{#if r.numeroAnnee}
								(A{r.numeroAnnee})
							{/if}
							{#if r.anneeUniversitaire}
								— {r.anneeUniversitaire}
							{/if}
						{/if}
					</div>

					<div class="text-xs text-slate-500">
						{#if r.email}
							{r.email}
						{:else}
							email: -
						{/if}
						{#if r.telephone}
							— {r.telephone}
						{/if}
						{#if r.enAlternance !== null}
							— alternance: {r.enAlternance ? 'Oui' : 'Non'}
						{/if}
					</div>
				</button>
			{/each}
		</div>
	{/if}

	{#if searchOpen && !loading && searchQuery.trim().length > 0 && searchResults.length === 0}
		<div class="mt-2 text-sm text-slate-500">Aucun resultat.</div>
	{/if}

	{#if requireClass && !selectedClass}
		<div class="mt-2 text-xs text-slate-500">Selectionne une classe pour rechercher.</div>
	{/if}
</div>
