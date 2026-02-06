<script lang="ts">
	import { onMount } from 'svelte';
	import type { YearTracking } from '$lib/models/YearTracking';
	import { Chart, registerables } from 'chart.js';

	Chart.register(...registerables);
	let selectedYear = '';
	let availableYears: string[] = [];
	let showYearDropdown = false;

	let suivisAnnuels: YearTracking[] = [];

	let tauxAbandon = 0;
	let tauxAbsence = 0;
	let tauxRetard = 0;

	let chartCanvas: HTMLCanvasElement;
	let chart: Chart;

	function toggleYearDropdown() {
		showYearDropdown = !showYearDropdown;
	}

	function selectYear(year: string) {
		selectedYear = year;
		showYearDropdown = false;
		getStatsForAllPromotion();
	}

	function generateYears() {
		const currentYear = new Date().getFullYear();
		const years = [];
		for (let i = 0; i < 3; i++) {
			const startYear = currentYear - i;
			years.push(`${startYear}-${startYear + 1}`);
		}
		availableYears = years;
		selectedYear = years[0]; 
	}

	async function getAllStudentPromotions() {
		try {
			const response = await fetch('/api/students', {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});
			const data = await response.json();
			suivisAnnuels = data.promotions ?? [];
		} catch (e) {
			console.error('getAllStudentPromotions error', e);
		}
	}

	async function getStatsForAllPromotion() {
		try {
			const response = await fetch('/api/statistics/promotions', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ yearsChoose: selectedYear })
			});
			const data = await response.json();
			console.log('Stats for all promotion data:', data);
			tauxAbandon = data.tauxAbandon ?? 0;
			tauxAbsence = data.tauxAbsence ?? 0;
			tauxRetard = data.tauxRetard ?? 0;
			updateChart();
		} catch (e) {
			console.error('getStatsForAllPromotion error', e);
		}
	}

	function updateChart() {
		if (chart) {
			chart.data.datasets[0].data = [tauxAbandon, tauxAbsence, tauxRetard];
			chart.update();
		}
	}

	function initChart() {
		if (chartCanvas) {
			if (chart) {
				chart.destroy();
			}
			chart = new Chart(chartCanvas, {
				type: 'doughnut',
				data: {
					labels: ['Taux abandon', "Taux d'absence", 'Taux de retard'],
					datasets: [
						{
							data: [tauxAbandon, tauxAbsence, tauxRetard],
							backgroundColor: ['#ef4444', '#f59e0b', '#3b82f6'],
							borderColor: ['#dc2626', '#d97706', '#1d4ed8'],
							borderWidth: 3
						}
					]
				},
				options: {
					responsive: true,
					maintainAspectRatio: true,
					plugins: {
						legend: {
							position: 'bottom' as const,
							labels: {
								padding: 20,
								font: {
									size: 12,
									weight: 'bold'
								},
								color: '#374151'
							}
						},
						tooltip: {
							callbacks: {
								label: function (context) {
									return context.label + ': ' + context.parsed + '%';
								}
							}
						}
					}
				}
			});
		}
	}

	onMount(() => {
		generateYears();
		getAllStudentPromotions();
		getStatsForAllPromotion();
		setTimeout(() => {
			initChart();
		}, 100);
	});
</script>

<section class="h-full w-full rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
	<div class="mb-4 flex items-center justify-between">
		<div class="flex items-center gap-2">
			<svg class="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
				/>
			</svg>
			<h4 class="text-sm font-semibold text-gray-900">Suivi Multi-annuel</h4>
		</div>
		<div class="relative">
			<button
				on:click={toggleYearDropdown}
				class="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
			>
				<svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
					/>
				</svg>
				{selectedYear || 'Sélectionner une année'}
			</button>
			{#if showYearDropdown}
				<div
					class="absolute right-0 z-10 mt-2 w-32 rounded-md border border-gray-200 bg-white shadow-lg"
				>
					{#each availableYears as year}
						<button
							on:click={() => selectYear(year)}
							class="block w-full px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 {year ===
							selectedYear
								? 'bg-gray-50 font-semibold'
								: ''}"
						>
							{year}
						</button>
					{/each}
				</div>
			{/if}
		</div>
	</div>

	<div
		class="via-blue-25 mb-5 rounded-lg border border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-6 shadow-md"
	>
		<h5 class="mb-6 text-sm font-semibold text-gray-900">Statistiques détaillées</h5>
		<div class="flex justify-center">
			<div class="h-64 w-64">
				<canvas bind:this={chartCanvas}></canvas>
			</div>
		</div>
	</div>

	<div class="grid grid-cols-3 gap-4">
		<div class="text-center">
			<p class="text-2xl font-bold text-gray-900">{tauxAbandon}%</p>
			<p class="text-xs text-gray-500">Taux abandon</p>
		</div>
		<div class="text-center">
			<p class="text-2xl font-bold text-gray-900">{tauxAbsence}%</p>
			<p class="text-xs text-gray-500">Taux d'absence</p>
		</div>
		<div class="text-center">
			<p class="text-2xl font-bold text-gray-900">{tauxRetard}%</p>
			<p class="text-xs text-gray-500">Taux de retard</p>
		</div>
	</div>
</section>
