<script lang="ts">
	import { createEventDispatcher } from 'svelte';

  export let endpoint: string = '/secretary';
  export let selectedClass: string | null = null;
  export let requireClass: boolean = false;
  export let compact: boolean = false;

	const dispatch = createEventDispatcher<{
		selectStudent: { idEtudiant: string; name: string; classe?: string };
	}>();

  let searchQuery = '';
  let searchResults: any[] = [];
  let searchOpen = false;
  let searchTimer: any = null;
  let loading = false;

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
	clearTimeout(searchTimer);

	if (searchQuery.trim().length === 0) {
		searchResults = [];
		searchOpen = false;
		return;
	}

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
			name: r.name,
			classe: r.classe
		});
	}

  function closeLater() {
    setTimeout(() => {
      searchOpen = false;
    }, 120);
  }

  function onFocus() {
    if (searchQuery.trim().length > 0) {
      searchOpen = true;
    }
  }
</script>

<div class="relative rounded-md border border-slate-200 bg-white p-3 shadow-sm">
	<label class="mb-1 block text-xs font-medium text-slate-600"> Rechercher un étudiant </label>

  <input
    type="text"
    class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
    placeholder="Rechercher..."
    bind:value={searchQuery}
    on:input={onSearchInput}
    on:focus={onFocus}    
    disabled={requireClass && !selectedClass}
  />
=======
          class="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
          on:mousedown|preventDefault
          on:click={() => selectFromSearch(r)}
        >
          <div class="font-medium text-slate-900">
          {r.name}
        {#if r.classe}
          <span class="text-xs text-slate-500"> — {r.classe}</span>
        {/if}
</div>

        </button>
      {/each}
    </div>
  {/if}

  {#if !compact && searchOpen && !loading && searchQuery.trim().length > 0 && searchResults.length === 0}
    <div class="mt-2 text-sm text-slate-500">Aucun résultat.</div>
  {/if}
=======
	{#if searchOpen && searchResults.length > 0}
		<div
			class="absolute top-[72px] right-3 left-3 z-10 max-h-60 overflow-auto rounded-md border border-slate-200 bg-white shadow-sm"
		>
			{#each searchResults as r (`${r.idEtudiant}-${r.idUtilisateur}`)}
				<button
					type="button"
					class="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
					on:mousedown|preventDefault
					on:click={() => selectFromSearch(r)}
				>
					<div class="font-medium text-slate-900">{r.name}</div>

					<div class="text-xs text-slate-500">
						{#if r.classe}
							{r.classe}
						{/if}
					</div>
				</button>
			{/each}
		</div>
	{/if}

	{#if searchOpen && !loading && searchQuery.trim().length > 0 && searchResults.length === 0}
		<div class="mt-2 text-sm text-slate-500">Aucun résultat.</div>
	{/if}
>>>>>>> fix/admin-manager
</div>
