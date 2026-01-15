<script lang="ts">
	import { onMount } from 'svelte';
	import type { YearTracking } from '$lib/models/YearTracking';

	let selectedPromotion = '';

	let suivisAnnuels: YearTracking[] = [];

	let tauxAbandon = 0;
	let tauxReussite = 0;
	let tauxAbsence = 0;
	let tauxRetard = 0;

	function openFilter() {}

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
				body: JSON.stringify({ yearsChoose: '2024' })
			});
			const data = await response.json();
			tauxAbandon = data.tauxAbandon ?? 0;
			tauxReussite = data.tauxReussite ?? 0;
			tauxAbsence = data.tauxAbsence ?? 0;
			tauxRetard = data.tauxRetard ?? 0;
		} catch (e) {
			console.error('getStatsForAllPromotion error', e);
		}
	}
	onMount(() => {
		getAllStudentPromotions();
		//getStatsForAllPromotion();
	});
</script>

<section class="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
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
		<button
			on:click={openFilter}
			class="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
		>
			<svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2"
					d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
				/>
			</svg>
			Filtrer
		</button>
	</div>

	<div class="mb-5 rounded-lg border-l-4 border-blue-500 bg-blue-50 p-4">
		<h5 class="mb-2 text-sm font-semibold text-gray-900">{selectedPromotion}</h5>
		<ul class="space-y-1">
			{#each suivisAnnuels as suivi}
				<li class="flex items-center gap-2 text-xs text-gray-600">
					<span class="h-1.5 w-1.5 rounded-full bg-blue-400"></span>
					{suivi.annee_universitaire}: {suivi.numero_annee} - {suivi.total_student} étudiants
				</li>
			{/each}
		</ul>
	</div>

	<div class="grid grid-cols-2 gap-x-8 gap-y-4">
		<div class="text-center">
			<p class="text-2xl font-bold text-gray-900">{tauxAbandon}%</p>
			<p class="text-xs text-gray-500">Taux abandon</p>
		</div>
		<div class="text-center">
			<p class="text-2xl font-bold text-gray-900">{tauxReussite}%</p>
			<p class="text-xs text-gray-500">Taux réussite</p>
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
