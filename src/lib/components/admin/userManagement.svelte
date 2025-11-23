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

	let userName = '';
	let userLastName = '';
	let userPassword = '';
	let userPhone = '';
	let userEmail = '';
	let userRole = '';

	let tabUser: User[];
	let tabFormations: Formation[] = [];

	function handleClose() {
		isModal = false;
		isModalAffectUser = false;
	}

	function addUser() {
		userRole = 'ETUDIANT';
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
		await fetch('/api/User/createUser', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				data: user
			})
		});
	}
	async function getAllUser() {
		const response = await fetch('/api/User/findAll', {
			method: 'GET',
			headers: { 'Content-Type': 'application/json' }
		});
		const result = await response.json();
		tabUser = result.userTab;
	}
	async function getStatsUserCount() {
		const response = await fetch('/api/Statistics/UserCount', {
			method: 'GET',
			headers: { 'Content-Type': 'application/json' }
		});
		const result = await response.json();
		totalUser = result.totalStudent ?? 0;
		totalTeacher = result.totalTeacher ?? 0;
		totalManager = result.totalManager ?? 0;
	}

	async function getStudentFormation() {
		const response = await fetch('/api/Statistics/StudentFormationCount', {
			method: 'GET',
			headers: { 'Content-Type': 'application/json' }
		});
		const result = await response.json();
		console.log(result);
		tabFormations = result.formations;
	}
	onMount(() => {
		getAllUser();
		getStatsUserCount();
		getStudentFormation();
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
					d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
				/>
			</svg>
			<h4 class="text-sm font-semibold text-gray-900">Gestion des Utilisateurs</h4>
		</div>
		<button
			on:click={addUser}
			class="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700"
		>
			+ Ajouter
		</button>
	</div>

	<div class="mb-5 space-y-3">
		{#each tabUser as user}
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
						<p class="text-xs text-gray-500">{user.role} - {user.univEmail?.split('@')[0] || ''}</p>
					</div>
				</div>
				<div class="flex items-center gap-1">
					<button
						type="button"
						aria-label="Éditer l'utilisateur"
						title="Éditer"
						class="p-1.5 text-gray-400 transition-colors hover:text-blue-600"
					>
						<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
							/>
						</svg>
					</button>
					<button
						type="button"
						aria-label="Supprimer l'utilisateur"
						title="Supprimer"
						class="p-1.5 text-gray-400 transition-colors hover:text-red-600"
					>
						<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
							/>
						</svg>
					</button>
				</div>
			</div>
		{/each}
	</div>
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
		</div>
	</Modal>
</section>
