<script lang="ts">
	import { promotionStore } from '$lib/store/promotionStore';
	import { sessionStore } from '$lib/store/sessionStore';
	import Modal from '$lib/components/modal.svelte';
	import DropDown from '$lib/components/dropDown.svelte';
	import type { studentList } from '$lib/models/studentList';

	let selectedPromotion: string = '';
	let session = sessionStore.get();
	let managerName = session ? session.userName : null;

	let manageConvocation: {
		name: string;
		lastName: string;
		date: string;
		send: string;
		state: string;
	}[] = [];
	let studentsList: studentList[] = [];

	let convocationsPage: number = 1;
	let convocationsPerPage: number = 3;
	let isModalConvocationOpen: boolean = false;
	let userId: string = '';
	let reasonConvocation: string = '';
	let dateConvocation: string = '';

	$: selectedPromotion = $promotionStore.promotionName;

	$: paginatedConvocations = manageConvocation.slice(
		(convocationsPage - 1) * convocationsPerPage,
		convocationsPage * convocationsPerPage
	);
	$: totalConvocationsPages = Math.ceil(manageConvocation.length / convocationsPerPage);
	$: studentOptions = studentsList.map(
		(student) => `${student.id} - ${student.name} ${student.lastName}`
	);

	$: if (selectedPromotion) {
		getConvocationManagement();
		getStudentListByPromotion();
	}
	/**
	 * Fetches convocation management data for the selected promotion group and updates the component state with the retrieved data.
	 * @returns {Promise<void>} A promise that resolves when the convocation management data has been successfully fetched and the component state has been updated.
	 * @throws {Error} Throws an error if there is an issue with the network request
	 */

	async function getConvocationManagement(): Promise<void> {
		try {
			const response = await fetch('/api/managers/convocationManagement', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ promotionName: selectedPromotion })
			});
			const data = await response.json();
			manageConvocation = data.convocationManagement ?? [];
			convocationsPage = 1;
		} catch (error) {
			console.error('Error fetching convocation management:', error);
		}
	}
	/**
	 * Fetches the list of students for the selected promotion group and updates the component state with the retrieved data.
	 * @return {Promise<void>} A promise that resolves when the student list has been successfully fetched and the component state has been updated.
	 * @throws {Error} Throws an error if there is an issue with the network request
	 */
	async function getStudentListByPromotion(): Promise<void> {
		try {
			const response = await fetch('/api/managers/students', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ promotionName: selectedPromotion })
			});
			const data = await response.json();
			studentsList = data.studentList ?? [];
		} catch (error) {
			console.error('Error fetching student list:', error);
		}
	}

	function addConvocation() {
		isModalConvocationOpen = true;
	}

	function handleClose() {
		isModalConvocationOpen = false;
	}

	function handleStudentSelect(selectedValue: string) {
		let id = '';
		if (selectedValue) {
			id = selectedValue.split(' - ')[0];
		}
		return id;
	}
	/**
	 * Sends a request to add a convocation for a specific user based on the selected student, reason, and date, and updates the component state accordingly.
	 * @param userId - The ID of the user for whom the convocation is being added.
	 * @returns {Promise<void>} A promise that resolves when the convocation has been successfully added.
	 * @throws {Error} Throws an error if there is an issue with the network request
	 */
	async function handleSaveConvocation(): Promise<void> {
		userId = handleStudentSelect(userId);
		await fetch('/api/notifications/convocations', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},

			body: JSON.stringify({ userId, reasonConvocation, createdBy: managerName, dateConvocation })
		});
		isModalConvocationOpen = false;
		userId = '';
		reasonConvocation = '';
		dateConvocation = '';
		await getConvocationManagement();
	}
</script>

<section class="rounded-lg bg-white p-6 shadow-sm">
	<h4 class="mb-4 text-lg font-semibold">Gestion des convocations</h4>
	<div class="mb-4 space-y-3">
		{#each paginatedConvocations as convocation}
			<div
				class="flex items-center justify-between rounded-lg p-4 {convocation.state === 'En attente'
					? 'border border-yellow-200 bg-yellow-50'
					: 'border border-green-200 bg-green-50'}"
			>
				<div class="flex-1">
					<p class="font-medium text-gray-900">{convocation.name} {convocation.lastName}</p>
					<p class="text-sm text-gray-600">{convocation.send} - {convocation.date}</p>
				</div>
				<div class="ml-4">
					<span
						class="rounded px-3 py-1 text-sm font-medium {convocation.state === 'En attente'
							? 'bg-yellow-200 text-yellow-800'
							: 'bg-green-200 text-green-800'}"
					>
						{convocation.state}
					</span>
				</div>
			</div>
		{/each}
	</div>
	{#if totalConvocationsPages > 1}
		<div class="mb-4 flex items-center justify-center gap-2">
			<button
				on:click={() => (convocationsPage = Math.max(1, convocationsPage - 1))}
				disabled={convocationsPage === 1}
				class="rounded px-3 py-1 text-sm {convocationsPage === 1
					? 'cursor-not-allowed bg-gray-200 text-gray-500'
					: 'bg-gray-300 hover:bg-gray-400'}"
			>
				Précédent
			</button>
			<span class="text-sm font-medium">Page {convocationsPage} / {totalConvocationsPages}</span>
			<button
				on:click={() => (convocationsPage = Math.min(totalConvocationsPages, convocationsPage + 1))}
				disabled={convocationsPage === totalConvocationsPages}
				class="rounded px-3 py-1 text-sm {convocationsPage === totalConvocationsPages
					? 'cursor-not-allowed bg-gray-200 text-gray-500'
					: 'bg-gray-300 hover:bg-gray-400'}"
			>
				Suivant
			</button>
		</div>
	{/if}
	<button
		on:click={addConvocation}
		class="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-medium text-white transition-colors hover:bg-blue-700"
	>
		<span class="text-xl">+</span>
		Nouvelle convocation
	</button>
</section>

<Modal
	openModal={isModalConvocationOpen}
	onClose={handleClose}
	onSave={handleSaveConvocation}
	title="Créer une nouvelle convocation"
>
	<div class="flex flex-col gap-4">
		<div class="flex flex-col gap-1.5">
			<label for="student-dropdown" class="text-sm font-medium text-gray-700"
				>Sélectionner un étudiant</label
			>
			<DropDown
				options={studentOptions}
				bind:selectedOption={userId}
				placeholder="Choisir un étudiant"
				on:change={() => handleStudentSelect(userId)}
			/>
		</div>
		<div class="flex flex-col gap-1.5">
			<label for="reason" class="text-sm font-medium text-gray-700">Raison de la convocation</label>
			<input
				id="reason"
				type="text"
				bind:value={reasonConvocation}
				placeholder="*********"
				class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>
		<div class="flex flex-col gap-1.5">
			<label for="date" class="text-sm font-medium text-gray-700">Date de la convocation</label>
			<input
				id="date"
				type="date"
				bind:value={dateConvocation}
				placeholder="**********"
				class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>
	</div>
</Modal>
