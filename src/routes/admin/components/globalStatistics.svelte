<script lang="ts">
	import { onMount } from 'svelte';


	let totalAbsence: number = 0;
	let totalRetard: number = 0;

	let rawFormations: {id: number, name: string; incidents: number }[] = [];
	let currentPage: number = 1;
	const itemsPerPage: number = 4;

	const currentYear = new Date().getFullYear();
	const schoolYears = [
		`2025-2026`,
		`${currentYear - 2}-${currentYear - 1}`,
		`${currentYear - 3}-${currentYear -  2}`,
	];
	let selectedYear = '2025-2026';

	$: totalIncident = totalAbsence + totalRetard;
	$: formations = rawFormations.map((f) => ({
		...f,
		progress: totalIncident > 0 ? Math.min(100, Math.round((f.incidents / totalIncident) * 100)) : 0
	}));
	$: totalPages = Math.ceil(formations.length / itemsPerPage);
	$: paginatedFormations = formations.slice(
		(currentPage - 1) * itemsPerPage,
		currentPage * itemsPerPage
	);

	async function getFormationsWithIncident() {
		try {
			const response = await fetch(`/api/formations/incidents?year=${selectedYear}`, {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});
			const data = await response.json();
			rawFormations = data.formations ?? [];
		} catch (e) {
			console.error('getFormationsWithIncident error', e);
		}
	}

	async function getTotalAbsence() {
		try {
			const response = await fetch(`/api/absences/count?year=${selectedYear}`, {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});
			const data = await response.json();
			totalAbsence = data.totalAbsence ?? 0;
		} catch (e) {
			console.error('getTotalAbsence error', e);
		}
	}

	async function getTotalRetard() {
		try {
			const response = await fetch(`/api/retards/count?year=${selectedYear}`, {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});
			const data = await response.json();
			totalRetard = data.totalRetard ?? 0;
		} catch (e) {
			console.error('getTotalRetard error', e);
		}
	}

	function loadData() {
		getTotalAbsence();
		getTotalRetard();
		getFormationsWithIncident();
	}

	onMount(() => {
		loadData();
	});
</script>

<section class="rounded-lg bg-white p-4 shadow-sm sm:p-5">
	<div class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
		<div class="flex items-center gap-2">
			
			<svg
				class="h-5 w-5 text-gray-500"
				xmlns="http://www.w3.org/2000/svg"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
			>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M3 7h18M3 12h18M3 17h18"
				/>
			</svg>
			<h4 class="text-sm font-semibold text-gray-900">
				Statistiques Globales
			</h4>
		</div>	
		<select
			class="cursor-pointer rounded-lg border border-gray-300 bg-white px-7 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:outline-none "
			bind:value={selectedYear}
			on:change={loadData}
		>
			{#each schoolYears as year (year)}
				<option value={year}>{year}</option>
			{/each}
		</select>
	</div>

	<div class="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
		<div class="rounded-lg bg-gray-50 p-4">
			<div class="text-2xl font-semibold text-gray-800">{totalRetard}</div>
			<div class="text-sm text-gray-500">Retards</div>
		</div>
		<div class="rounded-lg bg-gray-50 p-4">
			<div class="text-2xl font-semibold text-gray-800">{totalAbsence}</div>
			<div class="text-sm text-gray-500">Absences</div>
		</div>
		<div class="rounded-lg bg-gray-50 p-4">
			<div class="text-2xl font-semibold text-gray-800">{totalIncident}</div>
			<div class="text-sm text-gray-500">Total incidents</div>
		</div>
	</div>

	<div class="space-y-4">
		{#each paginatedFormations as f (f.id)}
			<div>
				<div class="mb-2 flex items-center justify-between">
					<div class="text-sm text-gray-700">{f.name}</div>
					<div class="text-sm text-gray-500">{f.incidents} incidents</div>
				</div>
				<div class="h-3 w-full overflow-hidden rounded bg-gray-200">
					<div class="h-3 rounded bg-gray-700" style="width: {f.progress}%"></div>
				</div>
			</div>
		{/each}
	</div>

	{#if totalPages > 1}
		<div class="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
			<button
				on:click={() => (currentPage = Math.max(1, currentPage - 1))}
				disabled={currentPage === 1}
				class="rounded-lg bg-gray-200 px-5 py-2 text-base font-medium text-gray-700 transition-opacity hover:bg-gray-300 disabled:opacity-50"
			>
				← Précédent
			</button>
			<span class="text-base text-gray-600">
				Page {currentPage} sur {totalPages}
			</span>
			<button
				on:click={() => (currentPage = Math.min(totalPages, currentPage + 1))}
				disabled={currentPage === totalPages}
				class="rounded-lg bg-gray-200 px-5 py-2 text-base font-medium text-gray-700 transition-opacity hover:bg-gray-300 disabled:opacity-50"
			>
				Suivant →
			</button>
		</div>
	{/if}
</section>
