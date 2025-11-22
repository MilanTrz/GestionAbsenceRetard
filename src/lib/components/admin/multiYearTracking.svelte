<script lang="ts">
	let selectedPromotion = 'Promotion 2022-2025';
	
	let suivisAnnuels = [
		{ periode: '2022-2023', niveau: 'L1', etudiants: 45 },
		{ periode: '2023-2024', niveau: 'L2', etudiants: 42 },
		{ periode: '2024-2025', niveau: 'L3', etudiants: 38 }
	];

	let tauxAbandon = 15.6;
	let tauxReussite = 84.4;
	let tauxAbsence = 25;
	let tauxRetard = 35;

	function openFilter() {

	}
</script>

<section class="bg-white rounded-xl shadow-sm border border-gray-200 p-5 w-full max-w-sm">
	<div class="flex items-center justify-between mb-4">
		<div class="flex items-center gap-2">
			<svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
			</svg>
			<h4 class="text-sm font-semibold text-gray-900">Suivi Multi-annuel</h4>
		</div>
		<button 
			on:click={openFilter}
			class="px-3 py-1.5 text-gray-600 text-xs font-medium rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors flex items-center gap-1"
		>
			<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"/>
			</svg>
			Filtrer
		</button>
	</div>

	<div class="bg-blue-50 rounded-lg p-4 mb-5 border-l-4 border-blue-500">
		<h5 class="text-sm font-semibold text-gray-900 mb-2">{selectedPromotion}</h5>
		<ul class="space-y-1">
			{#each suivisAnnuels as suivi}
				<li class="text-xs text-gray-600 flex items-center gap-2">
					<span class="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
					{suivi.periode}: {suivi.niveau} - {suivi.etudiants} étudiants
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