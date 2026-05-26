<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let selectedSeance: string = '';

  const dispatch = createEventDispatcher<{ saved: void }>();

type AttendanceStatus = 'present' | 'late' | 'absent';

type Student = {
  idEtudiant: string;
  userId: string;
  name: string;
  initialStatus: AttendanceStatus;
};

  let students: Student[] = [];
  let statusMap = new Map<string, AttendanceStatus>();  let loading = false;
  let saving = false;
  let errorMsg = '';
  let successMsg = '';
  let lastLoadedSeance = '';

  $: absentCount = Array.from(statusMap.values())
  .filter((v) => v === 'absent').length;

$: lateCount = Array.from(statusMap.values())
  .filter((v) => v === 'late').length;

  $: if (selectedSeance && selectedSeance !== lastLoadedSeance) loadStudents();

  async function loadStudents() {
    if (!selectedSeance) { students = []; statusMap = new Map(); return; }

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
statusMap = new Map(
  students.map((s) => [
    s.idEtudiant,
    s.initialStatus
  ])
);    } catch (e: any) {
      errorMsg = String(e?.message ?? e);
    } finally {
      loading = false;
    }
  }

function cycleStatus(id: string) {
  const next = new Map(statusMap);

  const current = next.get(id) ?? 'present';

  let newStatus: AttendanceStatus;

  if (current === 'present') {
    newStatus = 'late';
  } else if (current === 'late') {
    newStatus = 'absent';
  } else {
    newStatus = 'present';
  }

  next.set(id, newStatus);
  statusMap = next;
}

function setAll(absent: boolean) {
  const next = new Map(statusMap);
  students.forEach((s) => {
    next.set(s.idEtudiant, absent ? 'absent' : 'present');
  });
  statusMap = next;
}


  async function save() {
    saving = true;
    errorMsg = '';
    successMsg = '';

    try {
      const attendance = Array.from(statusMap.entries()).map(([id, status]) => ({
        studentId: id,
        status
      }));
      const res = await fetch('/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save-attendance',
          seanceId: selectedSeance,
          attendance
        })
      });

      const data = await res.json().catch(() => ({}));
      
      if (!res.ok) { errorMsg = data?.error ?? `Erreur serveur (${res.status})`; return; }

      successMsg = 'Présences enregistrées avec succès.';

      dispatch('saved');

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
statusMap = new Map(
  students.map((s) => [
    s.idEtudiant,
    s.initialStatus
  ])
);        }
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
      {absentCount} absent(s) •
      {lateCount} retard(s) •
      {students.length} étudiant(s)
    </span>
    </div>

<ul class="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
  {#each students as s (s.idEtudiant)}

    {@const status = statusMap.get(s.idEtudiant) ?? 'present'}
    {@const initial = s.initialStatus}

    <li
        class={`flex items-center justify-between px-4 py-3 transition-colors ${
          status === 'absent'
            ? 'bg-red-50'
            : status === 'late'
              ? 'bg-orange-50'
              : 'bg-white'
        }`}
      >
      <div class="flex items-center gap-3">

       <span
          class={`inline-block h-2 w-2 rounded-full ${
            status === 'absent'
              ? 'bg-red-400'
              : status === 'late'
                ? 'bg-orange-400'
                : 'bg-green-400'
          }`}
        ></span>

        <!-- Nom -->
        <span class="text-sm font-medium text-slate-900">
          {s.name}
        </span>

        <!-- Déjà enregistré -->
        {#if initial === status && status !== 'present'}
          <span class="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-600">
            Déjà enregistré
          </span>
        {/if}

        <!-- Suppression -->
        {#if initial !== 'present' && status === 'present'}
          <span class="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-600">
            À supprimer
          </span>
        {/if}

        <!-- Modification -->
        {#if initial !== status && initial !== 'present' && status !== 'present'}
          <span class="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-600">
            Modifié
          </span>
        {/if}

      </div>

      <button
        type="button"
        on:click={() => cycleStatus(s.idEtudiant)}
        class={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
          status === 'absent'
            ? 'bg-red-100 text-red-700 hover:bg-red-200'
            : status === 'late'
              ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
              : 'bg-green-100 text-green-700 hover:bg-green-200'
        }`}
      >
        {
          status === 'absent'
            ? 'Absent'
            : status === 'late'
              ? 'Retard'
              : 'Présent'
        }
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