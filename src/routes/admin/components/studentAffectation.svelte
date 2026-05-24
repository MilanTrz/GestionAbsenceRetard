<script lang="ts">
	import type { Formation } from '$lib/models/Formation';
	import { onMount } from 'svelte';
	import Modal from '$lib/components/modal.svelte';
	import type { User } from '$lib/models/User';
	import DropDown from '$lib/components/dropDown.svelte';
	import type { Group } from '$lib/models/Group';
	import ConfirmBox from '$lib/components/ConfirmBox.svelte';
	import logostudentAffect from '$lib/assets/adminInterface/logoAdminInterfaceStudentAffect.png';

	let isApprentice: boolean = false;
	let isModalAffectUser = false;
	let isModalUnaffectUser = false;
	let tabFormations: Formation[] = [];
	let currentPage: number = 1;
	const itemsPerPage: number = 1;
	let currentGroupPage: number = 1;
	const groupsPerPage: number = 10;
	let tabStudent: User[] = [];
	let selectedStuddent: string = '';
	let selectedStuddentUnaffect: string = '';
	let groupes: Group[] = [];
	let userGroup: string = '';
	let tabStudentUnaffect: User[] = [];
	let confirmAffectStudent = false;
	let confirmUnaffectStudent = false;

	$: totalPages = Math.ceil(tabFormations.length / itemsPerPage);
	$: paginatedFormations = tabFormations.slice(
		(currentPage - 1) * itemsPerPage,
		currentPage * itemsPerPage
	);
	$: currentFormation = paginatedFormations[0];
	$: totalGroupPages = currentFormation
		? Math.ceil(currentFormation.groupes.length / groupsPerPage)
		: 0;
	$: paginatedGroups = currentFormation
		? currentFormation.groupes.slice(
				(currentGroupPage - 1) * groupsPerPage,
				currentGroupPage * groupsPerPage
			)
		: [];
	$: if (currentFormation) currentGroupPage = 1;
	function affectStudent() {
		isModalAffectUser = true;
	}
	function unaffectStudent() {
		isModalUnaffectUser = true;
	}
	function handleClose() {
		isModalAffectUser = false;
		isModalUnaffectUser = false;
	}

	function cancelConfirmBox() {
		confirmAffectStudent = false;
		confirmUnaffectStudent = false;
	}

	function getStudentIdFromSelection(selection: string): number | null {
		if (!selection) return null;
		const id = selection.split(' - ')[0];
		return parseInt(id);
	}
	function getGroupIdFromSelection(selection: string): number | null {
		if (!selection) return null;
		const id = selection.split(' - ')[0];
		return parseInt(id);
	}
	async function getUnaffectStudents() {
		const response = await fetch('/api/students/unaffect', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' }
		});
		const result = await response.json();
		tabStudentUnaffect = result.tabUnaffect;
	}
	async function handleSaveAffectStudent() {
		isModalAffectUser = false;
		confirmAffectStudent = true;
	}
	async function handleSaveUnaffectStudent() {
		isModalUnaffectUser = false;
		confirmUnaffectStudent = true;
	}

	async function confirmAffectStudentAction() {
		const isApprenticeShip = isApprentice ? 1 : 0;
		const userId: number | null = getStudentIdFromSelection(selectedStuddent);
		const userIdGroup: number | null = getGroupIdFromSelection(userGroup);
		if (!userId) {
			console.error('Aucun étudiant sélectionné');
			confirmAffectStudent = false;
			return;
		}
		const response = await fetch('/api/students/affect', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				userId,
				userIdGroup,
				isApprenticeShip
			})
		});
		if (response.ok) {
			await getStudentFormation();
			await getUnaffectStudents();
		}
		confirmAffectStudent = false;
	}

	async function confirmUnaffectStudentAction() {
		await fetch('/api/students/unaffect', {
			method: 'DELETE',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				userId: getStudentIdFromSelection(selectedStuddentUnaffect)
			})
		});
		await getStudentFormation();
		await getUnaffectStudents();
		confirmUnaffectStudent = false;
	}
	async function getStudentFormation() {
		const response = await fetch('/api/statistics/students', {
			method: 'GET',
			headers: { 'Content-Type': 'application/json' }
		});
		const result = await response.json();
		tabFormations = result.formations;
	}
	async function getAllUser() {
		const response = await fetch('/api/users', {
			method: 'GET',
			headers: { 'Content-Type': 'application/json', 'X-Action': 'getAllStudents' }
		});
		const result = await response.json();
		tabStudent = result.userTab;
	}
	async function getAllGroups() {
		const response = await fetch('/api/groups', {
			method: 'GET',
			headers: { 'Content-Type': 'application/json', 'X-Action': 'getAllGroups' }
		});
		const result = await response.json();
		groupes = result.groups;
	}
	onMount(() => {
		getAllUser();
		getStudentFormation();
		getAllGroups();
		getUnaffectStudents();
	});
</script>

<section
	class="h-full w-full overflow-hidden rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
>
	<div class="mb-4 flex items-center justify-between">
		<div class="flex items-center gap-2">
			<img src={logostudentAffect} alt="logoStudentAffect" />
			<h4 class="text-sm font-semibold text-gray-900">Affectation Etudiants</h4>
		</div>
		<button
			class="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
			on:click={affectStudent}>Affecter</button
		>
		<button
			class="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
			on:click={unaffectStudent}>Désaffecter</button
		>
	</div>
	<div>
		{#each paginatedFormations as formation (formation.id)}
			<div class="mb-4 rounded-lg border border-gray-200 bg-white p-4">
				<div class="mb-3 flex items-center justify-between">
					<h3 class="text-base font-semibold text-gray-900">{formation.nom}</h3>
					<span class="text-sm text-gray-500">{formation.annee}-{formation.annee + 1}</span>
				</div>

				<div class="space-y-2">
					{#each paginatedGroups as groupe (groupe.id)}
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

				{#if totalGroupPages > 1}
					<div class="mt-4 flex items-center justify-center gap-2">
						<button
							on:click={() => (currentGroupPage = Math.max(1, currentGroupPage - 1))}
							disabled={currentGroupPage === 1}
							class="rounded bg-gray-200 px-3 py-1 text-sm text-gray-700 disabled:opacity-50"
						>
							← Précédent
						</button>
						<span class="text-sm text-gray-600">
							Page {currentGroupPage} sur {totalGroupPages}
						</span>
						<button
							on:click={() => (currentGroupPage = Math.min(totalGroupPages, currentGroupPage + 1))}
							disabled={currentGroupPage === totalGroupPages}
							class="rounded bg-gray-200 px-3 py-1 text-sm text-gray-700 disabled:opacity-50"
						>
							Suivant →
						</button>
					</div>
				{/if}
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

				<DropDown
					options={tabStudent.map(
						(student) => `${student.id} - ${student.name} ${student.lastName}`
					)}
					placeholder="Choisir un étudiant"
					bind:selectedOption={selectedStuddent}
				/>
			</div>
		</div>
		<DropDown
			options={groupes.map((group) => `${group.id} - ${group.nom}`)}
			placeholder="Choisir un groupe"
			bind:selectedOption={userGroup}
		/>
		<div class="flex flex-col gap-1.5">
			<label for="isApprenticeShip" class="text-sm font-medium text-gray-700">Apprentissage</label>
			<input
				id="isApprenticeShip"
				type="checkbox"
				bind:checked={isApprentice}
				class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>
	</Modal>
	<Modal
		openModal={isModalUnaffectUser}
		onClose={handleClose}
		onSave={handleSaveUnaffectStudent}
		title="Désaffecter un étudiant"
	>
		<div class="flex flex-col gap-4">
			<div class="flex flex-col gap-1.5">
				<label for="iduser" class="text-sm font-medium text-gray-700"
					>Identifiant de l'étudiant</label
				>

				<DropDown
					options={tabStudentUnaffect.map(
						(student) => `${student.id} - ${student.name} ${student.lastName}`
					)}
					placeholder="Choisir un étudiant"
					bind:selectedOption={selectedStuddentUnaffect}
				/>
			</div>
		</div>
	</Modal>
		{#if confirmAffectStudent}
			<ConfirmBox
				message={`Affecter ${selectedStuddent} à une formation et à un groupe ?`}
				cancelLabel="Annuler"
				confirmLabel="Confirmer"
				onCancel={cancelConfirmBox}
				onConfirm={confirmAffectStudentAction}
			/>
		{/if}
		{#if confirmUnaffectStudent}
			<ConfirmBox
				message={`Désaffecter ${selectedStuddentUnaffect} ?`}
				cancelLabel="Annuler"
				confirmLabel="Confirmer"
				onCancel={cancelConfirmBox}
				onConfirm={confirmUnaffectStudentAction}
			/>
		{/if}
</section>
