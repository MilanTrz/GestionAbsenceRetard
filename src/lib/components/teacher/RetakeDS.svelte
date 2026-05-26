<script lang="ts">
  import { createEventDispatcher } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';

  export let dsList: any[] = [];
  export let selectedStudentId: string = '';

  const dispatch = createEventDispatcher<{ selectStudent: { idEtudiant: string } }>();

  let selectedIds = new SvelteSet<number>();
  let retakeDate = '';
  let retakeTime = '';
  let saving = false;
  let successMsg = '';
  let errorMsg = '';

  function toggleSelect(id: number) {
    const next = new SvelteSet(selectedIds);
    if (next.has(id)) next.delete(id); else next.add(id);
    selectedIds = next;
  }

  function selectAll() {
    selectedIds = new SvelteSet(dsList.map((ds) => ds.idEtudiant));
  }

  function clearAll() {
    selectedIds = new SvelteSet();
  }

  async function scheduleRetake() {
    if (selectedIds.size === 0) { errorMsg = 'Sélectionne au moins un étudiant.'; return; }
    if (!retakeDate) { errorMsg = 'Sélectionne une date de rattrapage.'; return; }

    saving = true;
    errorMsg = '';
    successMsg = '';

    try {
      const res = await fetch('/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'schedule-retake',
          studentIds: Array.from(selectedIds),
          retakeDate,
          retakeTime: retakeTime || '08:00'
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) { errorMsg = data?.error ?? `Erreur serveur (${res.status})`; return; }

      successMsg = `${data.created} notification(s) créée(s) pour le ${retakeDate}${retakeTime ? ' à ' + retakeTime : ''}.`;
      selectedIds = new SvelteSet();
      retakeDate = '';
      retakeTime = '';
    } catch (e) {
      errorMsg = String(e);
    } finally {
      saving = false;
    }
  }
</script>

<section class="space-y-4">
  {#if dsList.length === 0}
    <div class="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
      Aucun DS à rattraper.
    </div>
  {:else}
    <!-- Actions de sélection -->
    <div class="flex items-center gap-2">
      <button
        type="button"
        class="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 hover:bg-slate-50"
        on:click={selectAll}
      >Tout sélectionner</button>
      <button
        type="button"
        class="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 hover:bg-slate-50"
        on:click={clearAll}
      >Tout désélectionner</button>
      <span class="ml-auto text-xs text-slate-400">
        {selectedIds.size} sélectionné(s) / {dsList.length}
      </span>
    </div>

    <!-- Tableau -->
    <table class="min-w-full divide-y divide-slate-200">
      <thead class="bg-slate-50">
        <tr>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">
            <input
              type="checkbox"
              checked={selectedIds.size === dsList.length}
              on:change={(e) => e.currentTarget.checked ? selectAll() : clearAll()}
            />
          </th>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Étudiant</th>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Date absence</th>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Statut</th>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Justification</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-200 bg-white">
        {#each dsList as ds (ds.idAbsence)}
          {@const isSelected = selectedIds.has(ds.idEtudiant)}
          <tr
            class="cursor-pointer transition-colors hover:bg-slate-50
              {selectedStudentId === String(ds.idEtudiant) ? 'bg-indigo-50' : ''}
              {isSelected ? 'bg-blue-50' : ''}"
            on:click={() => dispatch('selectStudent', { idEtudiant: String(ds.idEtudiant) })}
          >
            <td class="px-4 py-2" on:click|stopPropagation>
              <input
                type="checkbox"
                checked={isSelected}
                on:change={() => toggleSelect(ds.idEtudiant)}
              />
            </td>
            <td class="px-4 py-2 text-sm font-medium text-slate-900">{ds.name}</td>
            <td class="px-4 py-2 text-sm text-slate-600">{ds.date}</td>
            <td class="px-4 py-2 text-sm">
              <span class="rounded-full px-2 py-0.5 text-xs font-medium
                {ds.type === 'Justifiee' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}">
                {ds.type}
              </span>
            </td>
            <td class="px-4 py-2 text-sm text-slate-600">{ds.justification || '-'}</td>
          </tr>
        {/each}
      </tbody>
    </table>

    <!-- Formulaire de rattrapage -->
    {#if selectedIds.size > 0}
      <div class="rounded-xl border border-indigo-100 bg-indigo-50 p-4 space-y-3">
        <p class="text-sm font-medium text-indigo-800">
          Programmer un rattrapage pour {selectedIds.size} étudiant(s)
        </p>
        <div class="flex flex-wrap gap-3">
          <div>
            <label class="mb-1 block text-xs font-medium text-indigo-700">Date</label>
            <input
              type="date"
              bind:value={retakeDate}
              class="rounded-md border border-indigo-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label class="mb-1 block text-xs font-medium text-indigo-700">Heure (optionnel)</label>
            <input
              type="time"
              bind:value={retakeTime}
              class="rounded-md border border-indigo-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {#if errorMsg}
          <div class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{errorMsg}</div>
        {/if}
        {#if successMsg}
          <div class="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">{successMsg}</div>
        {/if}

        <div class="flex justify-end">
          <button
            type="button"
            disabled={saving}
            on:click={scheduleRetake}
            class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Enregistrement...' : 'Programmer le rattrapage'}
          </button>
        </div>
      </div>
    {/if}
  {/if}
</section>