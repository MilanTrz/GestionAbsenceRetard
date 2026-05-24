<script lang="ts">
	import ChartContainer from '$lib/components/ChartContainer.svelte';

	export let monthlyEvolution: Array<{ month: string; attendancePercent: number }> = [];
	export let isLoading = true;

	let monthlyChartData: any = null;
	let monthlyChartOptions: any = null;

	$: if (monthlyEvolution.length > 0) {
		initMonthlyChart();
	}

	const initMonthlyChart = () => {
		monthlyChartData = {
			labels: monthlyEvolution.map((m) => m.month),
			datasets: [
				{
					label: 'Taux de présence (%)',
					data: monthlyEvolution.map((m) => m.attendancePercent),
					borderColor: '#0f172a',
					backgroundColor: 'rgba(15, 23, 42, 0.05)',
					borderWidth: 2,
					fill: true,
					tension: 0.4,
					pointRadius: 5,
					pointBackgroundColor: '#0f172a',
					pointBorderColor: '#fff',
					pointBorderWidth: 2,
					pointHoverRadius: 7
				}
			]
		};

		monthlyChartOptions = {
			plugins: {
				legend: {
					display: true,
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
					titleFont: { size: 13 },
					bodyFont: { size: 12 }
				}
			},
			scales: {
				y: {
					beginAtZero: true,
					max: 100,
					ticks: {
						callback: function (value: any) {
							return value + '%';
						},
						color: '#94a3b8',
						font: {
							size: 11
						},
						padding: 10
					},
					grid: {
						color: '#e2e8f0'
					}
				},
				x: {
					grid: {
						display: false
					},
					ticks: {
						color: '#94a3b8',
						font: {
							size: 11
						}
					}
				}
			}
		};
	};
</script>

<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
	<div class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
		<h2 class="text-sm font-semibold text-slate-700">Évolution mensuelle</h2>
		<span class="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">12 mois</span>
	</div>
	<div class="px-6 py-6">
		{#if isLoading}
			<div class="flex h-64 items-center justify-center text-slate-500">
				<p>Chargement...</p>
			</div>
		{:else if monthlyEvolution.length === 0}
			<div
				class="flex h-64 items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-linear-to-br from-slate-50 to-slate-100 text-slate-500"
			>
				<div class="text-center">
					<i class="fa-solid fa-chart-area text-xl"></i>
					<p class="mt-2 text-sm">Aucune donnée disponible</p>
				</div>
			</div>
		{:else}
			<ChartContainer
				type="line"
				data={monthlyChartData}
				options={monthlyChartOptions}
				height="h-64"
			/>
		{/if}
	</div>
</div>
