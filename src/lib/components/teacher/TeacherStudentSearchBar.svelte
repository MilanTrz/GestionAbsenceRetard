<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let selectedClass: string = '';
  export let selectedCourse: string = '';
  export let selectedSeance: string = '';

  const dispatch = createEventDispatcher<{ selectStudent: { idEtudiant: string } }>();

  let searchQuery = '';
  let searchResults: any[] = [];
  let searchOpen = false;
  let searchTimer: any = null;
  let loading = false;
  let errorMsg = '';

  async function searchStudents(query: string) {
    const q = query.trim();

    if (!q) {
      searchResults = [];
      searchOpen = false;
      return;
    }

    loading = true;
    errorMsg = '';

    try {
      const res = await fetch('/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          classId: selectedClass || null,
          courseId: selectedCourse || null,
          seanceId: selectedSeance || null,
          search: q
        })
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        errorMsg = data?.error ? String(data.error) : `Erreur serveur (${res.status})`;
        searchResults = [];
        searchOpen = true;
        return;
      }

      searchResults = data.studentSearchResults ?? [];
      searchOpen = true;
    } catch (e: any) {
      errorMsg = String(e?.message ?? e);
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
  console.log('TeacherStudentSearchBar click ->', r);

  searchOpen = false;
  searchQuery = '';
  searchResults = [];

  dispatch('selectStudent', { idEtudiant: String(r.idEtudiant) });
}


  function closeLater() {
    setTimeout(() => {
      searchOpen = false;
    }, 120);
  }
</script>

<div class="relative rounded-md border border-slate-200 bg-white p-3 shadow-sm">
  <label class="mb-1 block text-xs font-medium text-slate-600">Rechercher un étudiant</label>

  <input
    type="text"
    class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
    placeholder="Rechercher..."
    bind:value={searchQuery}
    on:input={onSearchInput}
    on:focus={() => (searchOpen = true)}
    on:blur={closeLater}
  />

  {#if loading}
    <div class="mt-2 text-xs text-slate-500">Recherche...</div>
  {/if}

  {#if errorMsg}
    <div class="mt-2 text-xs text-red-600">{errorMsg}</div>
  {/if}

  {#if searchOpen && searchResults.length > 0}
    <div
      class="absolute left-3 right-3 top-[72px] z-10 max-h-60 overflow-auto rounded-md border border-slate-200 bg-white shadow-sm"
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
            idUtilisateur: {r.idUtilisateur}
          </div>
        </button>
      {/each}
    </div>
  {/if}

  {#if searchOpen && !loading && searchQuery.trim().length > 0 && searchResults.length === 0}
    <div class="mt-2 text-sm text-slate-500">Aucun résultat.</div>
  {/if}
</div>