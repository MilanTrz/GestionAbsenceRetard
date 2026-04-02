<script lang="ts">
	import { goto } from '$app/navigation';
	import { sessionStore } from '$lib/store/sessionStore';
	import type { sessionData } from '$lib/store/sessionStore';
	import { onMount } from 'svelte';
	import logoLogin from '$lib/assets/loginImage/logo_login_page.png';
	import { resolve } from '$app/paths';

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
	let userRole: string;

	function redirectByRole(role: string) {
		const roles = role
			.split(',')
			.map((item) => item.trim().toUpperCase())
			.filter(Boolean);

		if (roles.includes('ADMINISTRATEUR')) {
			goto(resolve('/admin'));
			return;
		}
		if (roles.includes('SECRETAIRE')) {
			goto(resolve('/secretary'));
			return;
		}
		if (roles.includes('RESPONSABLE')) {
			goto(resolve('/manager'));
			return;
		}
		if (roles.includes('ENSEIGNANT')) {
			goto(resolve('/teacher'));
			return;
		}
		if (roles.includes('ETUDIANT')) {
			goto(resolve('/student'));
			return;
		}
	}

	async function sendForm() {
		let newspecialIdUser: string;
		
	
		if (specialIdUser.includes('.')) {
			newspecialIdUser = specialIdUser;
		} else if (specialIdUser.includes('p')){
			newspecialIdUser =
				specialIdUser.includes('p') 
					? specialIdUser.replace('p', '1')
					: specialIdUser;
		} else {
			newspecialIdUser = specialIdUser;
		}
	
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
			sessionStore.set(userInfo, { remember: isChecked });
			window.setTimeout(() => {
				redirectByRole(userRole);
			});
		} else {
			isConnected = 1;
		}
	}
	onMount(async () => {
		const res = await fetch('/api/auth/check');
		const data = await res.json();

		if (data.user?.userRole) {
			sessionStore.set(data.user, { remember: sessionStore.getRemember() });
			redirectByRole(data.user.userRole);
		}
		
	});
</script>

<section class="flex min-h-screen items-center justify-center bg-gray-50 p-4">
	<div class="w-full max-w-md space-y-6">
		<div class="text-center">
			<div class="mb-4 flex justify-center">
				<div class="flex h-16 w-16 items-center justify-center rounded-full bg-gray-600">
					<img
						src={logoLogin}
						alt="logoLogin"
						width="64"
						height="64"
					/>
				</div>
			</div>
			<h2 class="mb-2 text-2xl font-semibold text-gray-800">Connexion</h2>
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

		<div class="rounded-lg bg-white p-6 shadow">
			<form on:submit|preventDefault={sendForm} class="space-y-4">
				<div>
					<label for="id" class="mb-1 block text-sm font-medium text-gray-700">
						Identifiant spécial
					</label>
					<input
						id="id"
						type="text"
						bind:value={specialIdUser}
						placeholder="Saisissez votre identifiant"
						class="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-gray-400 focus:outline-none"
					/>
				</div>

				<div>
					<label for="mdp" class="mb-1 block text-sm font-medium text-gray-700">
						Mot de passe
					</label>
					<div class="relative">
						<input
							id="mdp"
							type="password"
							bind:value={passwordUser}
							placeholder="Saisissez votre mot de passe"
							class="w-full rounded-md border border-gray-300 px-3 py-2 pr-10 focus:border-transparent focus:ring-2 focus:ring-gray-400 focus:outline-none"
						/>
					</div>
				</div>

				<div class="flex items-center justify-between">
					<label for="checkbox" class="flex items-center text-sm text-gray-700">
						<input
							id="checkbox"
							type="checkbox"
							bind:checked={isChecked}
							class="mr-2 h-4 w-4 rounded border-gray-300"
						/>
						Se souvenir de moi
					</label>
				</div>

				<button
					type="submit"
					class="w-full rounded-md bg-gray-800 py-2.5 font-medium text-white transition-colors hover:bg-gray-900 mb-10"
				>
					Se connecter
				</button>
			</form>
			<a href={resolve('/api/cas/login')}>
				<button
					type="button"
					class="w-full rounded-md bg-gray-800 py-2.5 font-medium text-white transition-colors hover:bg-gray-900"
				>
					Connexion CAS
				</button>
			</a>
		</div>


		<div class="rounded-lg bg-white p-6 text-center shadow">
			<h4 class="mb-2 text-base font-medium text-gray-800">Pas encore d'accès ?</h4>
			<p class="mb-4 text-sm text-gray-600">
				Vous devez demander un accès auprès de votre administrateur pour utiliser ce système.
			</p>
			<a href={resolve('/')}>
				<button
					type="button"
					class="inline-flex items-center rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50"
					on:click={() =>
						(window.location.href = "mailto:contact@adminUniv.com?subject=Demande d'accès")}
				>
					Demander un accès
				</button>
			</a>
		</div>
	</div>
</section>
