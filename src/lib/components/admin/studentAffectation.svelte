<script lang="ts">
	import type { Formation } from '$lib/models/Formation';
	import { onMount } from 'svelte';
	import Modal from '../modal.svelte';
	let userId: number;
	let userIdGroup: number;
	let isApprentice: boolean = false;
	let isModalAffectUser = false;
	let tabFormations: Formation[] = [];
	let currentPage: number = 1;
	const itemsPerPage: number = 1;
	
	$: totalPages = Math.ceil(tabFormations.length / itemsPerPage);
	$: paginatedFormations = tabFormations.slice(
		(currentPage - 1) * itemsPerPage,
		currentPage * itemsPerPage
	);
	function affectStudent() {
		isModalAffectUser = true;
	}
	function handleClose() {
		isModalAffectUser = false;
	}
	async function handleSaveAffectStudent() {
		const isApprenticeShip = isApprentice ? 1 : 0;
		await fetch('/api/students/affect', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				userId,
				userIdGroup,
				isApprenticeShip
			})
		});
		isModalAffectUser = false;
	}
	async function getStudentFormation() {
		const response = await fetch('/api/statistics/students', {
			method: 'GET',
			headers: { 'Content-Type': 'application/json' }
		});
		const result = await response.json();
		console.log(result);
		tabFormations = result.formations;
	}
	onMount(() => {
		getStudentFormation();
	});
</script>

<section class="w-full max-w-sm rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
	<div class="mb-4 flex items-center justify-between">
		<img
			src="/src/lib/assets/adminInterface/logoAdminInterfaceStudentAffect.png"
			alt="logoStudentAffect"
		/>
		<h4 class="text-sm font-semibold text-gray-900">Affectation Etudiants</h4>
		<button
			class="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
			on:click={affectStudent}>Affecter</button
		>
	</div>
	<div>
		{#each paginatedFormations as formation}
			<div class="mb-4 rounded-lg border border-gray-200 bg-white p-4">
				<div class="mb-3 flex items-center justify-between">
					<h3 class="text-base font-semibold text-gray-900">{formation.nom}</h3>
					<span class="text-sm text-gray-500">{formation.annee}-{formation.annee + 1}</span>
				</div>

				<div class="space-y-2">
					{#each formation.groupes as groupe}
						<div class="flex items-center gap-2 text-sm text-gray-600">
							<svg class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
								<path
									d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"
								/>
							</svg>
							<span>{groupe.nom}: {groupe.nombreEtudiants} étudiants</span>
						</div>
					{/each}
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
	<Modal
		openModal={isModalAffectUser}
		onClose={handleClose}
		onSave={handleSaveAffectStudent}
		title="Affecter un étudiant à une formation et à un groupe"
	>
		<div class="flex flex-col gap-4">
			<div class="flex flex-col gap-1.5">
				<label for="iduser" class="text-sm font-medium text-gray-700"
					>Identifiant de l'étudiant</label
				>
				<input
					id="iduser"
					type="text"
					bind:value={userId}
					placeholder="1******"
					class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
			<div class="flex flex-col gap-1.5">
				<label for="idgroup" class="text-sm font-medium text-gray-700">Identifiant du groupe</label>
				<input
					id="idgroup"
					type="text"
					bind:value={userIdGroup}
					placeholder="*"
					class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
			<div class="flex flex-col gap-1.5">
				<label for="isApprenticeShip" class="text-sm font-medium text-gray-700">Apprentissage</label
				>
				<input
					id="isApprenticeShip"
					type="checkbox"
					bind:checked={isApprentice}
					class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
		</div>
	</Modal>
</section>
