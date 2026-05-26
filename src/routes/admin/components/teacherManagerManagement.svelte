<script lang="ts">
	import type { Teacher } from '$lib/models/Teacher';
	import { onMount } from 'svelte';
	import Modal from '$lib/components/modal.svelte';
	import DropDown from '$lib/components/dropDown.svelte';
	import logoTeacherManager from '$lib/assets/adminInterface/logoAdminTeacherAndManager.png'; 
	import ConfirmBox from '$lib/components/ConfirmBox.svelte';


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
	let searchTerm: string = '';

	let unaffectedUsers: { id: number; name: string; lastName: string; label: string }[] = [];
	let selectedUnaffectedUser: string = '';

	let unaffectedManagers: { id: number; name: string; lastName: string; label: string }[] = [];
	let selectedUnaffectedManager: string = '';
	let availableFormations: { id: number; name: string; code: number; label: string }[] = [];
	let selectedFormation: string = '';

	let confirmAffectTeacher = false;
	let confirmAffectManager = false;
	


	$: filteredTeacher = (teachers ?? []).filter((teacher) => {
		if (!searchTerm) return true;
		const search = searchTerm.toLowerCase();
		return (
			teacher.name.toLowerCase().includes(search) ||
			teacher.last_name.toLowerCase().includes(search)
		);
	});

	$: totalPages = Math.ceil((filteredTeacher?.length ?? 0) / itemsPerPage);
	$: paginatedTeachers = (filteredTeacher ?? []).slice(
		(currentPage - 1) * itemsPerPage,
		currentPage * itemsPerPage
	);

	async function designTeachManager() {
		await getUnaffectedManagers();
		await getAvailableFormations();
		isModalAffectManager = true;
	}
	async function designTeacher() {
		await getUnaffectedUsers();
		isModalAffectTeacher = true;
	}
	function handleClose() {
		isModalAffectManager = false;
		isModalAffectTeacher = false;
		selectedUnaffectedUser = '';
		selectedUnaffectedManager = '';
		selectedFormation = '';
	}

	async function getUnaffectedManagers() {
		try {
			const response = await fetch('/api/managers/unaffected', {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});
			const data = await response.json();
			unaffectedManagers = data.managers ?? [];
		} catch (e) {
			console.error('getUnaffectedManagers error', e);
		}
	}

	async function getAvailableFormations() {
		try {
			const response = await fetch('/api/formations/available', {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});
			const data = await response.json();
			availableFormations = data.formations ?? [];
		} catch (e) {
			console.error('getAvailableFormations error', e);
		}
	}

	function handleManagerSelect(event: CustomEvent<{ selectedOption: string }>) {
		const selected = unaffectedManagers.find((u) => u.label === event.detail.selectedOption);
		if (selected) {
			teacherId = selected.id;
		}
	}

	function handleFormationSelect(event: CustomEvent<{ selectedOption: string }>) {
		const selected = availableFormations.find((f) => f.label === event.detail.selectedOption);
		if (selected) {
			formationId = selected.id;
		}
	}

	async function getUnaffectedUsers() {
		try {
			const response = await fetch('/api/teachers/unaffected', {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});
			const data = await response.json();
			unaffectedUsers = data.users ?? [];
		} catch (e) {
			console.error('getUnaffectedUsers error', e);
		}
	}

	function handleUserSelect(event: CustomEvent<{ selectedOption: string }>) {
		const selected = unaffectedUsers.find((u) => u.label === event.detail.selectedOption);
		if (selected) {
			teacherId = selected.id;
		}
	}
	async function handleSaveAffectManger() {
		isModalAffectManager = false;
		confirmAffectManager = true;
	}
	async function handleSaveAffectTeacher() {
		confirmAffectTeacher = true;	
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

	function cancelConfirmBox(){
		confirmAffectTeacher = false;
		confirmAffectManager = false;
	}
	async function confirmTeacher(){
		await fetch('/api/teachers/affect', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				teacherId: teacherId,
				domain: teacherDomain
			})
		});
		await getAllTeacher();
		confirmAffectTeacher = false;
	}
	async function confirmManager() {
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
		confirmAffectManager = false;
		await getAllTeacher();
	}
	onMount(() => {
		getAllTeacher();
	});
</script>

<section class="rounded-lg border border-gray-200 bg-white">
	<div
		class="flex flex-col gap-3 border-b border-gray-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
	>
		<div class="flex items-center gap-2">
			<img
				src={logoTeacherManager}
				alt="logoGestionUtilisateur"
				class="h-5 w-5"
			/>
			<h4 class="text-sm font-semibold text-gray-900">Enseignants & Responsables</h4>
		</div>
		<div class="flex flex-col gap-2 sm:flex-row sm:gap-3">
			<button
				on:click={designTeachManager}
				class="inline-flex items-center justify-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
				>+ Désigner Responsable</button
			>
			<button
				on:click={designTeacher}
				class="inline-flex items-center justify-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
				>+ Désigner Enseignant</button
			>
		</div>
	</div>
	<div class="divide-y divide-gray-100 overflow-x-auto">
		<div class="px-4 py-3">
			<div class="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 shadow-sm transition focus-within:border-blue-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100">
				<div class="flex items-center gap-2">
					<svg class="h-4 w-4 shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M21 21l-4.35-4.35m1.1-5.15a7 7 0 11-14 0 7 7 0 0114 0z"
						/>
					</svg>
					<input
						type="text"
						placeholder="Rechercher un enseignant..."
						class="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
						bind:value={searchTerm}
					/>
				</div>
			</div>
		</div>
		{#each paginatedTeachers as teacher (teacher.id_teacher)}
			<div class="px-4 py-3 text-sm">
				<div class="mb-1 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
					<div class="flex items-center gap-2">
						<h3 class="font-medium text-gray-900">
							{teacher.name + ' ' + teacher.last_name}
						</h3>
					</div>
					<span class="text-xs text-gray-500"
						>{teacher.responsable_annee.charAt(0).toUpperCase() +
							teacher.responsable_annee.slice(1).toLowerCase()}</span
					>
				</div>
				<p class="text-xs text-gray-500">{teacher.domain}</p>
			</div>
		{/each}
	</div>

	{#if totalPages > 1}
		<div
			class="flex flex-col gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-center"
		>
			<button
				on:click={() => (currentPage = Math.max(1, currentPage - 1))}
				disabled={currentPage === 1}
				class="rounded bg-gray-200 px-3 py-1 text-sm text-gray-700 transition-opacity disabled:opacity-50"
			>
				← Précédent
			</button>
			<span class="text-sm text-gray-600">
				Page {currentPage} sur {totalPages}
			</span>
			<button
				on:click={() => (currentPage = Math.min(totalPages, currentPage + 1))}
				disabled={currentPage === totalPages}
				class="rounded bg-gray-200 px-3 py-1 text-sm text-gray-700 transition-opacity disabled:opacity-50"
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
	title="Affecter un enseignant en tant que responsable d'une promotion"
>
	<div class="flex flex-col gap-4">
		<div class="flex flex-col gap-1.5">
			<label for="manager" class="text-sm font-medium text-gray-700"
				>Sélectionner un enseignant</label
			>
			<DropDown
				options={unaffectedManagers.map((u) => u.label)}
				bind:selectedOption={selectedUnaffectedManager}
				placeholder="Choisir un enseignant..."
				on:change={handleManagerSelect}
			/>
		</div>
		<div class="flex flex-col gap-1.5">
			<label for="formation" class="text-sm font-medium text-gray-700"
				>Sélectionner une formation</label
			>
			<DropDown
				options={availableFormations.map((f) => f.label)}
				bind:selectedOption={selectedFormation}
				placeholder="Choisir une formation..."
				on:change={handleFormationSelect}
			/>
		</div>
		<div class="flex flex-col gap-1.5">
			<label for="idgroup" class="text-sm font-medium text-gray-700">Nom de la promotion </label>
			<input
				id="idgroup"
				type="text"
				bind:value={nameClass}
				placeholder="Ex: M1 Informatique"
				class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>
		<div class="flex flex-col gap-1.5">
			<label for="yearLevel" class="text-sm font-medium text-gray-700">Rang de la formation </label>
			<input
				id="yearLevel"
				type="number"
				bind:value={yearLevel}
				placeholder="1, 2, 3..."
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
				>Sélectionner un utilisateur</label
			>
			<DropDown
				options={unaffectedUsers.map((u) => u.label)}
				bind:selectedOption={selectedUnaffectedUser}
				placeholder="Choisir un utilisateur..."
				on:change={handleUserSelect}
			/>
		</div>
		<div class="flex flex-col gap-1.5">
			<label for="domain" class="text-sm font-medium text-gray-700">Domaine de l'enseignant</label>
			<input
				id="domain"
				type="text"
				bind:value={teacherDomain}
				placeholder="Ex: Informatique, Mathématiques..."
				class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>
	</div>
</Modal>
{#if confirmAffectTeacher}
		<ConfirmBox
		message={`Affecter ${selectedUnaffectedUser} en tant qu'enseignant ?`}
		cancelLabel="Annuler"
		confirmLabel="Confirmer"
		onCancel={cancelConfirmBox}
		onConfirm={confirmTeacher}
	/>
{/if}
{#if confirmAffectManager}
		<ConfirmBox
		message={`Affecter ${selectedUnaffectedManager} en tant que reponsable d'année ?`}
		cancelLabel="Annuler"
		confirmLabel="Confirmer"
		onCancel={cancelConfirmBox}
		onConfirm={confirmManager}
	/>
{/if}
