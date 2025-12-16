<script lang="ts">
	import { dashboardMock } from "$lib/mocks/dashboardMock";
	import type { IndividualStudent } from "$lib/mocks/dashboardMock";

	export let student: IndividualStudent = dashboardMock.individualStudent;
</script>

<section class="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
	<h2 class="text-lg font-semibold">{student.name}</h2>
	<p class="text-sm text-slate-600">ID: {student.id} - {student.classe}</p>
	<p class="text-sm text-slate-600">Email: {student.email}</p>

	<ul class="flex gap-6 mt-2">
		<li>Absences totales: {student.stats.totalAbsences}</li>
		<li>Non justifiées: {student.stats.unjustifiedAbsences}</li>
		<li>DS à rattraper: {student.stats.dsToCatchUp}</li>
	</ul>

	<h3 class="text-md font-medium mt-4">Historique des absences</h3>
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
		<tbody class="bg-white divide-y divide-slate-200">
			{#each student.absences as a}
				<tr>
					<td class="px-4 py-2 text-sm text-slate-900">{a.date}</td>
					<td class="px-4 py-2 text-sm text-slate-900">{a.cours}</td>
					<td class="px-4 py-2 text-sm text-slate-900">{a.type}</td>
					<td class="px-4 py-2 text-sm text-slate-900">{a.statut}</td>
					<td class="px-4 py-2 text-sm text-slate-900">{a.justification}</td>
					<td class="px-4 py-2 text-sm text-slate-900">{a.action}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</section>
