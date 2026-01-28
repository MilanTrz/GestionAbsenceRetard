<script lang="ts">
	import { onMount } from 'svelte';

	let totalAbsence: number = 0;
	let totalRetard: number = 0;
	let totalIncident: number = 0;

	let formations: { name: string; incidents: number; progress: number }[] = [];
	let currentPage: number = 1;
	const itemsPerPage: number = 4;

	$: totalPages = Math.ceil(formations.length / itemsPerPage);
	$: paginatedFormations = formations.slice(
		(currentPage - 1) * itemsPerPage,
		currentPage * itemsPerPage
	);

	async function getFormationsWithIncident() {
		try {
			const response = await fetch('/api/formations/incidents', {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});
			const data = await response.json();
			formations = data.formations ?? [];
		} catch (e) {
			console.error('getTotalRetard error', e);
		}
	}

	async function getTotalAbsence() {
		try {
			const response = await fetch('/api/absences/count', {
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
			const response = await fetch('/api/retards/count', {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});
			const data = await response.json();
			totalRetard = data.totalRetard ?? 0;
		} catch (e) {
			console.error('getTotalRetard error', e);
		}
	}

	onMount(() => {
		//getTotalAbsence();
		getTotalRetard();
		getFormationsWithIncident();
	});

	$: totalIncident = totalAbsence + totalRetard;
	$: if (totalIncident > 0) {
		formations = formations.map((f) => ({
			...f,
			progress: Math.min(100, Math.round((f.incidents / totalIncident) * 100))
		}));
	}
</script>

<section class="rounded-lg bg-white p-5 shadow-sm">
	<div class="mb-4 flex items-start justify-between">
		<h4 class="flex items-center gap-2 text-lg font-semibold text-gray-800">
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
			Statistiques Globales
		</h4>
		<button class="rounded bg-gray-100 px-3 py-1 text-sm text-gray-700">2024-2025</button>
	</div>

	<div class="mb-4 grid grid-cols-2 gap-4">
		<div class="rounded-lg bg-gray-50 p-4">
			<div class="text-2xl font-semibold text-gray-800">{totalRetard}</div>
			<div class="text-sm text-gray-500">Retards ce mois</div>
		</div>
		<div class="rounded-lg bg-gray-50 p-4">
			<div class="text-2xl font-semibold text-gray-800">{totalAbsence}</div>
			<div class="text-sm text-gray-500">Absences ce mois</div>
		</div>
	</div>

	<div class="space-y-4">
		{#each paginatedFormations as f}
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
		<div class="mt-6 flex items-center justify-center gap-2">
			<button
				on:click={() => (currentPage = Math.max(1, currentPage - 1))}
				disabled={currentPage === 1}
				class="rounded bg-gray-200 px-3 py-1 text-sm text-gray-700 disabled:opacity-50"
			>
				← Précédent
			</button>
			<span class="text-sm text-gray-600">
				Page {currentPage} sur {totalPages}
			</span>
			<button
				on:click={() => (currentPage = Math.min(totalPages, currentPage + 1))}
				disabled={currentPage === totalPages}
				class="rounded bg-gray-200 px-3 py-1 text-sm text-gray-700 disabled:opacity-50"
			>
				Suivant →
			</button>
		</div>
	{/if}
</section>
