<script lang="ts">
	import { dashboardMock } from '$lib/mocks/dashboardMock';
	import type { RetakeDS } from '$lib/mocks/dashboardMock';

	export let dsList: RetakeDS[] = dashboardMock.retakeDS;
</script>

<section class="space-y-4">
	<h2 class="text-lg font-semibold">DS à rattraper</h2>
	<table class="min-w-full divide-y divide-slate-200">
		<thead class="bg-slate-50">
			<tr>
				<th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Étudiant</th>
				<th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Cours</th>
				<th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Date</th>
				<th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Motif</th>
				<th class="px-4 py-2 text-left text-sm font-medium text-slate-500">Statut</th>
			</tr>
		</thead>
		<tbody class="divide-y divide-slate-200 bg-white">
			{#each dsList as ds (ds.id)}
				<tr>
					<td class="px-4 py-2 text-sm text-slate-900">{ds.studentName}</td>
					<td class="px-4 py-2 text-sm text-slate-900">{ds.cours}</td>
					<td class="px-4 py-2 text-sm text-slate-900">{ds.date}</td>
					<td class="px-4 py-2 text-sm text-slate-900">{ds.motif}</td>
					<td class="px-4 py-2 text-sm text-slate-900">{ds.statut}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</section>
