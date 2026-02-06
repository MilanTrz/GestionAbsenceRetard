<script lang="ts">
	import type { Teacher } from '$lib/models/Teacher';
	import { onMount } from 'svelte';
	import Modal from '$lib/components/modal.svelte';
	let teachers: Teacher[];
	let isModalAffectManager: boolean = false;
	let isModalAffectTeacher: boolean = false;
	let teacherId: number;
	let teacherDomain: string = '';
	let nameClass: string = '';
	let formationId: number;
	let yearLevel: number;
	let currentPage: number = 1;
	const itemsPerPage: number = 5;

	$: totalPages = Math.ceil((teachers?.length ?? 0) / itemsPerPage);
	$: paginatedTeachers = (teachers ?? []).slice(
		(currentPage - 1) * itemsPerPage,
		currentPage * itemsPerPage
	);

	function designTeachManager() {
		isModalAffectManager = true;
	}
	function designTeacher() {
		isModalAffectTeacher = true;
	}
	function handleClose() {
		isModalAffectManager = false;
		isModalAffectTeacher = false;
	}
	async function handleSaveAffectManger() {
		await fetch('/api/managers/affect-formation', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				managerId: teacherId,
				className: nameClass,
				yearLevel,
				formationId
			})
		});
		isModalAffectManager = false;
	}
	async function handleSaveAffectTeacher() {
		await fetch('/api/teachers/affect', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				teacherId: teacherId,
				domain: teacherDomain
			})
		});
		isModalAffectTeacher = false;
	}

	async function getAllTeacher() {
		const response = await fetch('/api/teachers', {
			method: 'GET',
			headers: { 'Content-Type': 'application/json' }
		});
		const result = await response.json();
		teachers = result.teachers;
	}
	onMount(() => {
		getAllTeacher();
	});
</script>

<section class="rounded-lg border border-gray-200 bg-white">
	<div class="flex items-center justify-between border-b border-gray-200 px-4 py-3">
		<div class="flex items-center gap-2">
			<img
				src="/src/lib/assets/adminInterface/logoAdminTeacherAndManager.png"
				alt="logoGestionUtilisateur"
				class="h-5 w-5"
			/>
			<h4 class="text-sm font-medium text-gray-900">Enseignants & Responsables</h4>
		</div>
		<button
			on:click={designTeachManager}
			class="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
			>+ DésignerResponsable</button
		>
		<button
			on:click={designTeacher}
			class="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
			>+ DésignerEnseignant</button
		>
	</div>
	<div class="divide-y divide-gray-100">
		{#each paginatedTeachers as teacher}
			<div class="px-4 py-3">
				<div class="mb-1 flex items-start justify-between">
					<div class="flex items-center gap-2">
						<h3 class="text-sm font-medium text-gray-900">
							{teacher.name + ' ' + teacher.last_name}
						</h3>
					</div>
					<span class="text-xs text-gray-500"
						>{teacher.responsable_annee.charAt(0).toUpperCase() +
							teacher.responsable_annee.slice(1).toLowerCase()}</span
					>
				</div>
				<p class="ml-10 text-xs text-gray-500">{teacher.domain}</p>
			</div>
		{/each}
	</div>

	{#if totalPages > 1}
		<div class="flex items-center justify-center gap-2 border-t border-gray-200 px-4 py-3">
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
<Modal
	openModal={isModalAffectManager}
	onClose={handleClose}
	onSave={handleSaveAffectManger}
	title="Affecter un enseignant en tant que reponsable d'une promotion"
>
	<div class="flex flex-col gap-4">
		<div class="flex flex-col gap-1.5">
			<label for="iduser" class="text-sm font-medium text-gray-700"
				>Identifiant de l'enseignant</label
			>
			<input
				id="iduser"
				type="text"
				bind:value={teacherId}
				placeholder="1******"
				class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>
		<div class="flex flex-col gap-1.5">
			<label for="idgroup" class="text-sm font-medium text-gray-700">Nom de la promotion </label>
			<input
				id="idgroup"
				type="text"
				bind:value={nameClass}
				placeholder="*"
				class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>
		<div class="flex flex-col gap-1.5">
			<label for="yearLevel" class="text-sm font-medium text-gray-700">Rang de la formation </label>
			<input
				id="yearLevel"
				type="number"
				bind:value={yearLevel}
				placeholder="*"
				class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>
		<div class="flex flex-col gap-1.5">
			<label for="formationId" class="text-sm font-medium text-gray-700"
				>Identifiant de la formation
			</label>
			<input
				id="formationId"
				type="number"
				bind:value={formationId}
				placeholder="*"
				class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>
	</div>
</Modal>
<Modal
	openModal={isModalAffectTeacher}
	onClose={handleClose}
	onSave={handleSaveAffectTeacher}
	title="Affecter un enseignant"
>
	<div class="flex flex-col gap-4">
		<div class="flex flex-col gap-1.5">
			<label for="iduser" class="text-sm font-medium text-gray-700"
				>Identifiant de l'enseignant</label
			>
			<input
				id="iduser"
				type="text"
				bind:value={teacherId}
				placeholder="1******"
				class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>
		<div class="flex flex-col gap-1.5">
			<label for="iduser" class="text-sm font-medium text-gray-700">Domaine de l'enseignant</label>
			<input
				id="iduser"
				type="text"
				bind:value={teacherDomain}
				placeholder="******"
				class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>
	</div>
</Modal>
