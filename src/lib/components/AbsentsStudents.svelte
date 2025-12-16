<script lang="ts">
	import { dashboardMock } from "$lib/mocks/dashboardMock";
	import type { AbsentStudent } from "$lib/mocks/dashboardMock";

	export let students: AbsentStudent[] = dashboardMock.absentsStudents;
</script>

<section class="space-y-4">
	<h2 class="text-lg font-semibold">Étudiants absents</h2>
	<table class="min-w-full divide-y divide-slate-200">
		<thead class="bg-slate-50">
			<tr>
				<th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Nom</th>
				<th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Cours</th>
				<th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Type</th>
				<th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Date</th>
				<th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Justification</th>
			</tr>
		</thead>
		<tbody class="bg-white divide-y divide-slate-200">
			{#each students as s}
				<tr>
					<td class="px-4 py-2 text-sm text-slate-900">{s.name}</td>
					<td class="px-4 py-2 text-sm text-slate-900">{s.cours}</td>
					<td class="px-4 py-2 text-sm text-slate-900">{s.type}</td>
					<td class="px-4 py-2 text-sm text-slate-900">{s.date}</td>
					<td class="px-4 py-2 text-sm text-slate-900">{s.justification}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</section>
