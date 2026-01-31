<script lang="ts">
export let student: any = {
    id: '',
    name: 'Aucun étudiant sélectionné',
    classe: '',
    email: '',
    stats: {
      totalAbsences: 0,
      unjustifiedAbsences: 0,
      dsToCatchUp: 0
    },
    absences: []
  };
</script>

<section class="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
	<h2 class="text-lg font-semibold">
		{student.name || 'Aucun étudiant sélectionné'}
	</h2>

	<p class="text-sm text-slate-600">
		ID: {student.id || '-'} - {student.classe || '-'}
	</p>

	<p class="text-sm text-slate-600">
		Email: {student.email || '-'}
	</p>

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
				</tr>
			{/each}
		</tbody>
	</table>
	{:else}
	<p class="text-sm text-slate-500 italic">
		Aucune absence à afficher.
	</p>
	{/if}
</section>