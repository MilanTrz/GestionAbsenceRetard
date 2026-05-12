<script lang="ts">
	import ChartContainer from '$lib/components/ChartContainer.svelte';

	export let subjectStats: Array<{ courseName: string; percent: number; summary: string }> = [];
	export let isLoading = true;

	let subjectChartData: any = null;
	let subjectChartOptions: any = null;

	$: if (subjectStats.length > 0) {
		initSubjectChart();
	}

	const initSubjectChart = () => {
		const colors = [
			'#3b82f6',
			'#ef4444',
			'#10b981',
			'#f59e0b',
			'#8b5cf6',
			'#ec4899',
			'#14b8a6',
			'#f97316'
		];

		subjectChartData = {
			labels: subjectStats.map((s) => s.courseName),
			datasets: [
				{
					data: subjectStats.map((s) => s.percent),
					backgroundColor: colors.slice(0, subjectStats.length),
					borderColor: '#fff',
					borderWidth: 2
				}
			]
		};

		subjectChartOptions = {
			plugins: {
				legend: {
					position: 'right',
					labels: {
						usePointStyle: true,
						padding: 15,
						font: {
							size: 12,
							weight: 500
						},
						color: '#64748b'
					}
				},
				tooltip: {
					backgroundColor: '#1e293b',
					padding: 12,
					callbacks: {
						label: function (context: any) {
							return context.label + ': ' + context.parsed + '%';
						}
					}
				}
			}
		};
	};
</script>

<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
	<div class="border-b border-slate-100 px-6 py-4">
		<h2 class="text-sm font-semibold text-slate-700">Répartition par matière</h2>
	</div>
	<div class="px-6 py-6">
		{#if isLoading}
			<div class="flex h-64 items-center justify-center text-slate-500">
				<p>Chargement...</p>
			</div>
		{:else if subjectStats.length === 0}
			<div
				class="flex h-64 items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-linear-to-br from-slate-50 to-slate-100 text-slate-500"
			>
				<div class="text-center">
					<i class="fa-solid fa-chart-pie text-xl"></i>
					<p class="mt-2 text-sm">Aucune donnée disponible</p>
				</div>
			</div>
		{:else}
			<ChartContainer
				type="doughnut"
				data={subjectChartData}
				options={subjectChartOptions}
				height="h-64"
			/>
		{/if}
	</div>
</div>
