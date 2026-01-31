<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let student: any = {
    id: '',
    name: 'Aucun étudiant sélectionné',
    classe: '',
    email: '',
    stats: { totalAbsences: 0, unjustifiedAbsences: 0, dsToCatchUp: 0 },
    absences: []
  };

  export let selectedClass: string = '';
  export let selectedCourse: string = '';
  export let selectedSeance: string = '';

  const dispatch = createEventDispatcher<{ selectStudent: { idEtudiant: string } }>();

  let searchQuery = '';
  let searchResults: any[] = [];
  let searchOpen = false;
  let searchTimer: any = null;

  async function searchStudents(query: string) {
    const q = query.trim();
    if (!q || !selectedClass) {
      searchResults = [];
      searchOpen = false;
      return;
    }

    const res = await fetch('/teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        classId: selectedClass,
        courseId: selectedCourse || null,
        seanceId: selectedSeance || null,
        search: q
      })
    });

    if (!res.ok) {
      console.error('POST /teacher (search) failed', res.status);
      return;
    }

    const data = await res.json();
    searchResults = data.studentSearchResults ?? [];
    searchOpen = true;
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

    dispatch('selectStudent', { idEtudiant: String(r.idEtudiant) });
  }
</script>

<section class="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
  <div class="relative rounded-md border border-slate-200 bg-white p-3 shadow-sm">
    <label class="mb-1 block text-xs font-medium text-slate-600">Rechercher un étudiant</label>

    <input
      type="text"
      class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
      placeholder="Rechercher..."
      bind:value={searchQuery}
      on:input={onSearchInput}
      on:focus={() => (searchOpen = true)}
      disabled={!selectedClass}
    />

    {#if searchOpen && searchResults.length > 0}
      <div
        class="absolute left-3 right-3 top-[72px] z-10 max-h-60 overflow-auto rounded-md border border-slate-200 bg-white shadow-sm"
      >
        {#each searchResults as r (`${r.idEtudiant}-${r.idUtilisateur}`)}
          <button
            type="button"
            class="block w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
            on:click={() => selectFromSearch(r)}
          >
            <div class="font-medium text-slate-900">{r.name}</div>
            <div class="text-xs text-slate-500">idUtilisateur: {r.idUtilisateur}</div>
          </button>
        {/each}
      </div>
    {/if}

    {#if searchOpen && searchQuery.trim().length > 0 && searchResults.length === 0}
      <div class="mt-2 text-sm text-slate-500">Aucun résultat.</div>
    {/if}

    {#if !selectedClass}
      <div class="mt-2 text-xs text-slate-500">Sélectionne une classe pour rechercher.</div>
    {/if}
  </div>

  <h2 class="text-lg font-semibold">{student.name || 'Aucun étudiant sélectionné'}</h2>

  <p class="text-sm text-slate-600">
    ID utilisateur : {student.userId || '-'} — Classe : {student.classe || '-'}
  </p>

  <p class="text-sm text-slate-600">Email: {student.email || '-'}</p>

  <ul class="mt-2 flex gap-6 text-sm">
    <li>Absences totales: {student.stats?.totalAbsences ?? 0}</li>
    <li>Non justifiées: {student.stats?.unjustifiedAbsences ?? 0}</li>
    <li>DS à rattraper: {student.stats?.dsToCatchUp ?? 0}</li>
  </ul>

  <h3 class="text-md mt-4 font-medium">Historique des absences</h3>

  {#if student.absences?.length > 0}
    <table class="min-w-full divide-y divide-slate-200">
      <thead class="bg-slate-50">
        <tr>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Date</th>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Cours</th>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Type</th>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Statut</th>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Justification</th>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Action</th>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">DS</th>
        </tr>
      </thead>

      <tbody class="divide-y divide-slate-200 bg-white">
        {#each student.absences as a}
          <tr>
            <td class="px-4 py-2 text-sm">{a.date}</td>
            <td class="px-4 py-2 text-sm">{a.cours}</td>
            <td class="px-4 py-2 text-sm">{a.type}</td>
            <td class="px-4 py-2 text-sm">{a.statut}</td>
            <td class="px-4 py-2 text-sm">{a.justification}</td>
            <td class="px-4 py-2 text-sm">{a.action}</td>
            <td class="px-4 py-2 text-sm">
              <input type="checkbox" checked={Number(a.ds) === 1} disabled />
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  {:else}
    <p class="text-sm text-slate-500 italic">Aucune absence à afficher.</p>
  {/if}
</section>
