<script lang="ts">
	import type { User } from '$lib/models/User';
	import Modal from '$lib/components/modal.svelte';
	import { onMount } from 'svelte';
	import type { Formation } from '$lib/models/Formation';


	let totalUser = 0;
	let totalTeacher = 0;
	let totalManager = 0;
	let isModal = false;
	let isModalAffectUser = false;
	let isModalUpdateUser = false;

	let userName = '';
	let userLastName = '';
	let userPassword = '';
	let userPhone = '';
	let userEmail = '';
	let userRole = '';

	let tabUser: User[];
	let tabFormations: Formation[] = [];
	let currentPage: number = 1;
	const itemsPerPage: number = 6;

	$: totalPages = Math.ceil((tabUser?.length ?? 0) / itemsPerPage);
	$: paginatedUsers = (tabUser ?? []).slice(
		(currentPage - 1) * itemsPerPage,
		currentPage * itemsPerPage
	);
	let userUpdate: User;

	function handleClose() {
		isModal = false;
		isModalAffectUser = false;
		isModalUpdateUser = false;
	}

	function addUser() {
		isModal = true;
	}

	async function handleSaveAddUser() {
		const year = new Date().getFullYear().toString().slice(-2);
		const randomPart = Math.floor(Math.random() * 100000)
			.toString()
			.padStart(5, '0');
		const userId = Number(`1${year}${randomPart}`);
		isModal = false;

		let user: User = {
			id: userId,
			name: userName,
			lastName: userLastName,
			password: userPassword,
			phone: userPhone,
			univEmail: userEmail,
			role: userRole
		};
		const response = await fetch('/api/users', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				data: user
			})
		});
		if (response.ok) {
			await getAllUser();
			await getStatsUserCount();
		}
	}
	async function getAllUser() {
		const response = await fetch('/api/users', {
			method: 'GET',
			headers: { 'Content-Type': 'application/json' }
		});
		const result = await response.json();
		tabUser = result.userTab;
	}
	async function getStatsUserCount() {
		const response = await fetch('/api/statistics/users', {
			method: 'GET',
			headers: { 'Content-Type': 'application/json' }
		});
		const result = await response.json();
		totalUser = result.totalStudent ?? 0;
		totalTeacher = result.totalTeacher ?? 0;
		totalManager = result.totalManager ?? 0;
	}

	async function getStudentFormation() {
		const response = await fetch('/api/statistics/students', {
			method: 'GET',
			headers: { 'Content-Type': 'application/json' }
		});
		const result = await response.json();
		tabFormations = result.formations;
	}
	async function handleDeleteUser(userId: number) {
		const url = `/api/users?userId=${encodeURIComponent(userId)}`;
		const response = await fetch(url, {
			method: 'DELETE',
			headers: { 'Content-Type': 'application/json' }
		});
		if (response.ok) {
			
			await getAllUser();
			await getStatsUserCount();
		}
	}
	async function handleUpdateUser(
		userId: number,
		name: string,
		lastName: string,
		phone: string,
		univEmail: string,
		role: string
	) {
		userUpdate = {
			id: userId,
			name: name,
			lastName: lastName,
			phone: phone,
			univEmail: univEmail,
			password: '',
			role: role
		};
		isModalUpdateUser = true;
	}
	async function handleSaveUpdateUser() {
		const response = await fetch('/api/users', {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				data: userUpdate
			})
		});
		if (response.ok) {
			await getAllUser();
			await getStatsUserCount();
		}
		isModalUpdateUser = false;
	}
	onMount(() => {
		getAllUser();
		getStatsUserCount();
		getStudentFormation();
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
					d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
				/>
			</svg>
			<h4 class="text-sm font-semibold text-gray-900">Gestion des Utilisateurs</h4>
		</div>
		<button
			on:click={addUser}
			class="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
		>
			+ Ajouter
		</button>
	</div>

	<div class="mb-5 space-y-3">
		{#each paginatedUsers as user}
			<div class="flex items-center justify-between py-2">
				<div class="flex items-center gap-3">
					<div class="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200">
						<svg class="h-5 w-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
							<path
								fill-rule="evenodd"
								d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
								clip-rule="evenodd"
							/>
						</svg>
					</div>
					<div>
						<p class="text-sm font-medium text-gray-900">{user.name} {user.lastName}</p>
						<p class="text-xs text-gray-500">{user.role}</p>
					</div>
				</div>
				<div class="flex gap-2">
					<button
						on:click={() =>
							handleUpdateUser(
								user.id,
								user.name,
								user.lastName,
								user.phone,
								user.univEmail,
								user.role
							)}
						class="text-green-500 hover:text-green-700"
						aria-label="Modifier l'utilisateur"
					>
						<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
							/>
						</svg>
					</button>
					<button
						on:click={() => handleDeleteUser(user.id)}
						class="text-red-500 hover:text-red-700"
						aria-label="Supprimer l'utilisateur"
					>
						<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M6 18L18 6M6 6l12 12"
							/>
						</svg>
					</button>
				</div>
			</div>
		{/each}
	</div>
	{#if totalPages > 1}
		<div class="mt-3 flex items-center justify-center gap-2">
			<button
				on:click={() => (currentPage = Math.max(1, currentPage - 1))}
				disabled={currentPage === 1}
				class="rounded bg-gray-200 px-3 py-1 text-sm text-gray-700 disabled:opacity-50"
			>
				← Précédent
			</button>
			<span class="text-sm text-gray-600">Page {currentPage} sur {totalPages}</span>
			<button
				on:click={() => (currentPage = Math.min(totalPages, currentPage + 1))}
				disabled={currentPage === totalPages}
				class="rounded bg-gray-200 px-3 py-1 text-sm text-gray-700 disabled:opacity-50"
			>
				Suivant →
			</button>
		</div>
	{/if}
	<div class="grid grid-cols-3 gap-4 border-t border-gray-100 pt-4">
		<div class="text-center">
			<p class="text-2xl font-bold text-gray-900">{totalUser}</p>
			<p class="text-xs text-gray-500">Étudiants</p>
		</div>
		<div class="text-center">
			<p class="text-2xl font-bold text-gray-900">{totalTeacher}</p>
			<p class="text-xs text-gray-500">Enseignants</p>
		</div>
		<div class="text-center">
			<p class="text-2xl font-bold text-gray-900">{totalManager}</p>
			<p class="text-xs text-gray-500">Responsables</p>
		</div>
	</div>
	<Modal
		openModal={isModal}
		onClose={handleClose}
		onSave={handleSaveAddUser}
		title="Ajouter un utilisateur"
	>
		<div class="flex flex-col gap-4">
			<div class="flex flex-col gap-1.5">
				<label for="name" class="text-sm font-medium text-gray-700">Prénom de l'utilisateur</label>
				<input
					id="name"
					type="text"
					bind:value={userName}
					placeholder="Jean"
					class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
			<div class="flex flex-col gap-1.5">
				<label for="lastName" class="text-sm font-medium text-gray-700">Nom de l'utilisateur</label>
				<input
					id="lastName"
					type="text"
					bind:value={userLastName}
					placeholder="Dupont"
					class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
			<div class="flex flex-col gap-1.5">
				<label for="email" class="text-sm font-medium text-gray-700">Email de l'utilisateur</label>
				<input
					id="email"
					type="email"
					bind:value={userEmail}
					placeholder="jeandupont@etu..."
					class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
			<div class="flex flex-col gap-1.5">
				<label for="password" class="text-sm font-medium text-gray-700"
					>Mot de passe de l'utilisateur</label
				>
				<input
					id="password"
					type="password"
					bind:value={userPassword}
					placeholder="••••••••"
					class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
			<div class="flex flex-col gap-1.5">
				<label for="phone" class="text-sm font-medium text-gray-700"
					>Téléphone de l'utilisateur</label
				>
				<input
					id="phone"
					type="tel"
					bind:value={userPhone}
					placeholder="+33 6 56 46 49 92"
					class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
			<div class="flex flex-col gap-1.5">
				<label for="role" class="text-sm font-medium text-gray-700">Rôle de l'utilisateur</label>
				<input
					id="role"
					type="text"
					bind:value={userRole}
					placeholder="etudiant"
					class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
		</div>
	</Modal>
	<Modal
		openModal={isModalUpdateUser}
		onClose={handleClose}
		onSave={handleSaveUpdateUser}
		title="Mettre à jour un utilisateur"
	>
		<div class="flex flex-col gap-4">
			<div class="flex flex-col gap-1.5">
				<label for="name" class="text-sm font-medium text-gray-700">Prénom de l'utilisateur</label>
				<input
					id="name"
					type="text"
					bind:value={userUpdate.name}
					class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
			<div class="flex flex-col gap-1.5">
				<label for="lastName" class="text-sm font-medium text-gray-700">Nom de l'utilisateur</label>
				<input
					id="lastName"
					type="text"
					bind:value={userUpdate.lastName}
					class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
			<div class="flex flex-col gap-1.5">
				<label for="email" class="text-sm font-medium text-gray-700">Email de l'utilisateur</label>
				<input
					id="email"
					type="email"
					bind:value={userUpdate.univEmail}
					class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
			<div class="flex flex-col gap-1.5">
				<label for="role" class="text-sm font-medium text-gray-700">Rôle de l'utilisateur</label>
				<input
					id="role"
					type="text"
					bind:value={userUpdate.role}
					class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
				/>
			</div>
		</div>
	</Modal>
</section>
