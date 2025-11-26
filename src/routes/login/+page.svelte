<script lang="ts">
	import { goto } from '$app/navigation';
	import { sessionStore } from '$lib/store/sessionStore';
	import type { sessionData } from '$lib/store/sessionStore';
	import { onMount } from 'svelte';

	let specialIdUser: string = '';
	let passwordUser: string = '';
	let isChecked: boolean = false;
	let isConnected = -1;
	let repbody: {
		message: string;
		userId: number;
		userName: string;
		userEmail: string;
		userStudentClass?: string;
		userPhoneNumber: string;
		userRole: string;
	};
	let userRole:string;

	async function sendForm() {
		let newspecialIdUser: number = parseInt(specialIdUser.replace('p', '1'));
		const response = await fetch('/login', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				idUser: newspecialIdUser,
				passwordUser: passwordUser,
				isChecked
			})
		});
		repbody = await response.json();
		if (response.status === 201) {
			isConnected = 0;
			const userId = repbody.userId;
			const userName = repbody.userName;
			const userEmail = repbody.userEmail;
			const userStudentClass = repbody.userStudentClass ?? 'Pas un étudiant';
			const userPhoneNumber = repbody.userPhoneNumber;
			userRole = repbody.userRole;
			const userInfo: sessionData = {
				userId,
				userName,
				userEmail,
				userStudentClass,
				userPhoneNumber,
				userRole
			};
			sessionStore.set(userInfo);
			window.setTimeout(() => {
				switch (userRole){
					case 'ETUDIANT':
						goto('/student');
						break;
					case 'ENSEIGNANT':
						goto('/teacher')
						break;
					case 'RESPONSABLE':
						goto('/manager')
						break;
					case 'SECRETAIRE':
						goto('/secretary')
						break;
					case 'ADMINISTRATEUR':
						goto('/admin')
						break;

						
				}
			});
		} else {
			isConnected = 1;
		}
		onMount(async () => {
		const res = await fetch('/api/loginChecked');
		const data = await res.json();

		if (data.user) {
			if (userRole){
				switch (userRole){
					case 'ETUDIANT':
						goto('/student');
						break;
					case 'ENSEIGNANT':
						goto('/teacher')
						break;
					case 'RESPONSABLE':
						goto('/manager')
						break;
					case 'SECRETAIRE':
						goto('/secretary')
						break;
					case 'ADMINISTRATEUR':
						goto('/admin')
						break;

						
				}
			}
			
		}
	});

	}
</script>

<section class="min-h-screen bg-gray-50 flex items-center justify-center p-4">
	<div class="w-full max-w-md space-y-6">
	
		<div class="text-center">
			<div class="flex justify-center mb-4">
				<div class="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center">
					<img
						src="/src/lib/assets/loginImage/logo_login_page.png"
						alt="logoLogin"
						width="64"
						height="64"
						
					/>
				</div>
			</div>
			<h2 class="text-2xl font-semibold text-gray-800 mb-2">Connexion</h2>
			<p class="text-sm text-gray-600">Système de gestion des retards et absences</p>
		</div>

	
		{#if isConnected === 0}
			<p class="rounded bg-green-500 px-4 py-2 text-center text-white">
				{repbody.message}
			</p>
		{:else if isConnected === 1}
			<p class="rounded bg-red-500 px-4 py-2 text-center text-white">
				{repbody.message}
			</p>
		{/if}

		
		<div class="bg-white rounded-lg shadow p-6">
			<form on:submit|preventDefault={sendForm} class="space-y-4">
				<div>
					<label for="id" class="block text-sm font-medium text-gray-700 mb-1">
						Identifiant spécial
					</label>
					<input
						id="id"
						type="text"
						bind:value={specialIdUser}
						placeholder="Saisissez votre identifiant"
						class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent"
					/>
				</div>

				<div>
					<label for="mdp" class="block text-sm font-medium text-gray-700 mb-1">
						Mot de passe
					</label>
					<div class="relative">
						<input
							id="mdp"
							type="password"
							bind:value={passwordUser}
							placeholder="Saisissez votre mot de passe"
							class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent pr-10"
						/>
						<span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
							🔒
						</span>
					</div>
				</div>

				<div class="flex items-center justify-between">
					<label for="checkbox" class="flex items-center text-sm text-gray-700">
						<input
							id="checkbox"
							type="checkbox"
							bind:checked={isChecked}
							class="w-4 h-4 mr-2 border-gray-300 rounded"
						/>
						Se souvenir de moi
					</label>
				</div>

				<button
					type="submit"
					class="w-full bg-gray-800 text-white py-2.5 rounded-md hover:bg-gray-900 transition-colors font-medium"
				>
					🔓 Se connecter
				</button>
			</form>
		</div>

		
		<div class="bg-white rounded-lg shadow p-6 text-center">
			<h4 class="text-base font-medium text-gray-800 mb-2">Pas encore d'accès ?</h4>
			<p class="text-sm text-gray-600 mb-4">
				Vous devez demander un accès auprès de votre administrateur pour utiliser ce système.
			</p>
			<a href="/">
				<button
					type="button"
					class="inline-flex items-center px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
					on:click={() => window.location.href = 'mailto:contact@adminUniv.com?subject=Demande d\'accès'}
				>
					✉️ Demander un accès
				</button>
			</a>
		</div>
	</div>
</section>