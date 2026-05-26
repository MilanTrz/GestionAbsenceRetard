<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	export let endpoint: string = '/secretary';
	export let selectedClass: string | null = null;
	export let requireClass: boolean = false;
	export let compact: boolean = false;

	type StudentResult = {
		idEtudiant: string | number;
		idUtilisateur?: string | number;
		name: string;
		classe?: string;
	};

	const dispatch = createEventDispatcher<{
		selectStudent: { idEtudiant: string; name: string; classe?: string };
	}>();

	let searchQuery = '';
	let searchResults: StudentResult[] = [];
	let searchOpen = false;
	let searchTimer: ReturnType<typeof setTimeout> | null = null;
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
			const res = await fetch(endpoint, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					classId: selectedClass || null,
					search: q
				})
			});

			if (!res.ok) {
				console.error('Search failed', res.status);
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
		if (searchTimer) {
			clearTimeout(searchTimer);
		}

		if (searchQuery.trim().length === 0) {
			searchResults = [];
			searchOpen = false;
			return;
		}

		searchTimer = setTimeout(() => {
			searchStudents(searchQuery);
		}, 250);
	}

	function onFocus() {
		if (searchQuery.trim().length > 0) {
			searchOpen = true;
		}
	}

	function closeLater() {
		setTimeout(() => {
			searchOpen = false;
		}, 120);
	}

	function selectFromSearch(result: StudentResult) {
		searchOpen = false;
		searchQuery = '';
		searchResults = [];

		dispatch('selectStudent', {
			idEtudiant: String(result.idEtudiant),
			name: result.name,
			classe: result.classe
		});
	}
</script>

<div class="relative rounded-md border border-slate-200 bg-white p-3 shadow-sm">
	<label for="student-search-input" class="mb-1 block text-xs font-medium text-slate-600">
		Rechercher un étudiant
	</label>

	<input
		id="student-search-input"
		type="text"
		class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
		placeholder="Rechercher..."
		bind:value={searchQuery}
		on:input={onSearchInput}
		on:focus={onFocus}
		on:blur={closeLater}
		disabled={requireClass && !selectedClass}
	/>

	{#if loading}
		<div class="mt-2 text-xs text-slate-500">Recherche...</div>
	{/if}

	{#if searchOpen && searchResults.length > 0}
		<div
			class="absolute top-18 right-3 left-3 z-10 max-h-60 overflow-auto rounded-md border border-slate-200 bg-white shadow-sm"
		>
			{#each searchResults as result (`${result.idEtudiant}-${result.idUtilisateur ?? ''}`)}
				<button
					type="button"
					class="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
					on:mousedown|preventDefault
					on:click={() => selectFromSearch(result)}
				>
					<div class="font-medium text-slate-900">{result.name}</div>
					{#if result.classe}
						<div class="text-xs text-slate-500">{result.classe}</div>
					{/if}
				</button>
			{/each}
		</div>
	{/if}

	{#if searchOpen && !loading && searchQuery.trim().length > 0 && searchResults.length === 0 && !compact}
		<div class="mt-2 text-sm text-slate-500">Aucun résultat.</div>
	{/if}
</div>