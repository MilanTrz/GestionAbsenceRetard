<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import StudentSearch from '$lib/components/teacher/TeacherStudentSearchBar.svelte';

  export let student = {
    id: '',
    name: 'Aucun étudiant sélectionné',
    classe: '',
    email: '',
    stats: { totalAbsences: 0, unjustifiedAbsences: 0, dsToCatchUp: 0 },
    absencesPagination: { page: 1, pageSize: 10, totalRows: 0, totalPages: 1 },
    absences: [] as {
	  id: string;
	  date: string;
	  cours: string;
	  type: string;
	  statut: string;
	  justification: string;
	  ds: number | string;
	}[]
  };

  export let selectedClass: string = '';
  export let selectedCourse: string = '';
  export let selectedSeance: string = '';

  const dispatch = createEventDispatcher<{
    pageChange: { page: number };
    selectStudent: { idEtudiant: string };
  }>();

  function goToPage(p: number) {
    const total = Number(student?.absencesPagination?.totalPages ?? 1);
    const next = Math.max(1, Math.min(total, p));
    dispatch('pageChange', { page: next });
  }

  function onSelectStudent(event: CustomEvent<{ idEtudiant: string }>) {
    dispatch('selectStudent', event.detail);
  }
</script>

<section class="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

  <!-- Barre de recherche étudiant -->
  <StudentSearch
    {selectedClass}
    {selectedCourse}
    {selectedSeance}
    on:selectStudent={onSelectStudent}
  />

  <h2 class="text-lg font-semibold">{student.name || 'Aucun étudiant sélectionné'}</h2>

  <p class="text-sm text-slate-600">
    ID utilisateur : {student.id || '-'} — Classe : {student.classe || '-'}
  </p>

  <p class="text-sm text-slate-600">Email: {student.email || '-'}</p>

  <ul class="mt-2 flex gap-6 text-sm">
    <li>Absences totales: {student.stats?.totalAbsences ?? 0}</li>
    <li>Non justifiées: {student.stats?.unjustifiedAbsences ?? 0}</li>
    <li>DS à rattraper: {student.stats?.dsToCatchUp ?? 0}</li>
    <li>Retards totaux: {student.stats?.totalRetards ?? 0}</li>
  </ul>

  <div class="flex items-center justify-between gap-3 pt-2">
    <h3 class="text-md font-medium">Historique del'élève</h3>

    {#if student?.absencesPagination}
      <div class="flex items-center gap-2">
        <span class="text-sm text-slate-600">
          Page {student.absencesPagination.page} / {student.absencesPagination.totalPages}
        </span>
        <button
          type="button"
          class="rounded-md border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          on:click={() => goToPage(student.absencesPagination.page - 1)}
          disabled={student.absencesPagination.page <= 1}
        >Précédent</button>
        <button
          type="button"
          class="rounded-md border border-slate-200 bg-white px-3 py-1 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          on:click={() => goToPage(student.absencesPagination.page + 1)}
          disabled={student.absencesPagination.page >= student.absencesPagination.totalPages}
        >Suivant</button>
      </div>
    {/if}
  </div>

  {#if student.absences?.length > 0}
    <table class="min-w-full divide-y divide-slate-200">
      <thead class="bg-slate-50">
        <tr>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Date</th>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Cours</th>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Type</th>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Statut</th>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Justification</th>
          <th class="px-4 py-2 text-left text-sm font-medium text-slate-500">DS</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-200 bg-white">
        {#each student.absences as a (a.id)}
          <tr>
            <td class="px-4 py-2 text-sm">{a.date}</td>
            <td class="px-4 py-2 text-sm">{a.cours}</td>
            <td class="px-4 py-2 text-sm">{a.type}</td>
            <td class="px-4 py-2 text-sm">{a.statut}</td>
            <td class="px-4 py-2 text-sm">{a.justification}</td>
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