<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let selectedSeance: string = '';

  const dispatch = createEventDispatcher<{ saved: void }>();

  type Student = {
    idEtudiant: string;
    userId: string;
    name: string;
    alreadyAbsent: boolean;
  };

  let students: Student[] = [];
  let absentSet = new Set<string>();
  let loading = false;
  let saving = false;
  let errorMsg = '';
  let successMsg = '';
  let lastLoadedSeance = '';

  $: if (selectedSeance && selectedSeance !== lastLoadedSeance) loadStudents();

  async function loadStudents() {
    if (!selectedSeance) { students = []; absentSet = new Set(); return; }

    loading = true;
    errorMsg = '';
    successMsg = '';
    lastLoadedSeance = selectedSeance;

    try {
      const res = await fetch('/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'load-students', seanceId: selectedSeance })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) { errorMsg = data?.error ?? `Erreur serveur (${res.status})`; return; }

      students = data.students ?? [];
      // Pré-cocher les déjà absents
      absentSet = new Set(students.filter((s) => s.alreadyAbsent).map((s) => s.idEtudiant));
    } catch (e: any) {
      errorMsg = String(e?.message ?? e);
    } finally {
      loading = false;
    }
  }

  function toggleAbsent(id: string) {
    const next = new Set(absentSet);
    if (next.has(id)) next.delete(id); else next.add(id);
    absentSet = next;
  }

  function setAll(absent: boolean) {
    absentSet = absent ? new Set(students.map((s) => s.idEtudiant)) : new Set();
  }

  async function save() {
    saving = true;
    errorMsg = '';
    successMsg = '';

    try {
      // absentIds = togglés absents
      // presentIds = étaient absents en BDD mais maintenant togglés présents
      const absentIds = Array.from(absentSet);
      const presentIds = students
        .filter((s) => s.alreadyAbsent && !absentSet.has(s.idEtudiant))
        .map((s) => s.idEtudiant);

      const res = await fetch('/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save-absences',
          seanceId: selectedSeance,
          absentIds,
          presentIds
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) { errorMsg = data?.error ?? `Erreur serveur (${res.status})`; return; }

      const saved   = data.saved   ?? 0;
      const deleted = data.deleted ?? 0;

      successMsg = [
        saved   > 0 ? `${saved} absence(s) enregistrée(s)` : '',
        deleted > 0 ? `${deleted} absence(s) supprimée(s)` : '',
        saved === 0 && deleted === 0 ? 'Aucune modification.' : ''
      ].filter(Boolean).join(', ');

      dispatch('saved');

      // Recharge pour rafraîchir les badges sans écraser les toggles
      loading = true;
      try {
        const res2 = await fetch('/teacher', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'load-students', seanceId: selectedSeance })
        });
        const data2 = await res2.json().catch(() => ({}));
        if (res2.ok) {
          students = data2.students ?? [];
          // Resync absentSet depuis la BDD
          absentSet = new Set(students.filter((s) => s.alreadyAbsent).map((s) => s.idEtudiant));
        }
      } finally {
        loading = false;
      }

    } catch (e: any) {
      errorMsg = String(e?.message ?? e);
    } finally {
      saving = false;
    }
  }
</script>

<div class="space-y-4">
  {#if !selectedSeance}
    <div class="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
      Sélectionne une séance dans les filtres pour déclarer des absences.
    </div>

  {:else if loading}
    <div class="text-sm text-slate-500">Chargement des étudiants...</div>

  {:else if errorMsg}
    <div class="rounded-md bg-red-50 px-4 py-3 text-sm text-red-600">{errorMsg}</div>

  {:else if students.length === 0}
    <div class="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
      Aucun étudiant trouvé pour cette séance.
    </div>

  {:else}
    <div class="flex items-center gap-2">
      <button
        type="button"
        class="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs text-slate-600 hover:bg-slate-50"
        on:click={() => setAll(false)}
      >Tous présents</button>
      <button
        type="button"
        class="rounded-md border border-red-200 bg-red-50 px-3 py-1 text-xs text-red-600 hover:bg-red-100"
        on:click={() => setAll(true)}
      >Tous absents</button>
      <span class="ml-auto text-xs text-slate-400">
        {absentSet.size} absent(s) / {students.length} étudiant(s)
      </span>
    </div>

    <ul class="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
      {#each students as s (s.idEtudiant)}
        {@const isAbsent = absentSet.has(s.idEtudiant)}
        <li class="flex items-center justify-between px-4 py-3 transition-colors {isAbsent ? 'bg-red-50' : 'bg-white'}">
          <div class="flex items-center gap-3">
            <span class="inline-block h-2 w-2 rounded-full {isAbsent ? 'bg-red-400' : 'bg-green-400'}"></span>
            <span class="text-sm font-medium text-slate-900">{s.name}</span>
            {#if s.alreadyAbsent && isAbsent}
              <span class="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-600">
                Déjà enregistrée
              </span>
            {/if}
            {#if s.alreadyAbsent && !isAbsent}
              <span class="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-600">
                À supprimer
              </span>
            {/if}
          </div>
          <button
            type="button"
            on:click={() => toggleAbsent(s.idEtudiant)}
            class="rounded-md px-3 py-1 text-xs font-medium transition-colors
              {isAbsent ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}"
          >
            {isAbsent ? 'Absent' : 'Présent'}
          </button>
        </li>
      {/each}
    </ul>

    {#if successMsg}
      <div class="rounded-md bg-green-50 px-4 py-3 text-sm text-green-700">{successMsg}</div>
    {/if}

    <div class="flex justify-end">
      <button
        type="button"
        disabled={saving}
        on:click={save}
        class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {saving ? 'Enregistrement...' : 'Enregistrer les absences'}
      </button>
    </div>
  {/if}
</div>