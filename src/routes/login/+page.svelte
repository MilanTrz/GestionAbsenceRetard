<script lang="ts">
	import { goto } from '$app/navigation';
	import { sessionStore } from '$lib/store/sessionStore';
	import type { sessionData } from '$lib/store/sessionStore';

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

	async function sendForm() {
		let newspecialIdUser: number = parseInt(specialIdUser.replace('p', '1'));
		const response = await fetch('/login', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				idUser: newspecialIdUser,
				passwordUser: passwordUser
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
			const userRole = repbody.userRole;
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
				goto('/home');
			});
		} else {
			isConnected = 1;
		}
	}
</script>

<section>
	<div>
		<img
			src="src/lib/assets/loginImage/logo_login_page.png"
			alt="logoLogin"
			width="64"
			height="64"
		/>
		<h2>Connexion</h2>
		<p>Système de gestion des retards et absences</p>
	</div>
	{#if isConnected === 0}
		<p class="mb-4 rounded bg-green-500 px-4 py-2 text-center text-white">
			{repbody.message}
		</p>
	{:else if isConnected === 1}
		<p class="mb-4 rounded bg-red-500 px-4 py-2 text-center text-white">
			{repbody.message}
		</p>
	{/if}

	<div>
		<form on:submit|preventDefault={sendForm}>
			<label for="id">Identifiant spécial</label>
			<input
				id="id"
				type="text"
				bind:value={specialIdUser}
				placeholder="Saisissez votre identifiant"
			/>
			<label for="mdp">Mot de passe</label>
			<input
				id="mdp"
				type="password"
				bind:value={passwordUser}
				placeholder="Saisissez votre mot de passe "
			/>
			<label for="checkbox">Se souvenir de moi</label>
			<input id="checkbox" type="checkbox" bind:checked={isChecked} />
			<a href="/">Mot de passe oublié?</a>
			<button type="submit">Se connecter</button>
		</form>
	</div>
	<div>
		<h4>Pas encore d'accès?</h4>
		<p>Vous devez demander un accès auprès de votre administrateur pour utiliser ce système.</p>
		<a href="/"><button>Demander un accès</button></a>
	</div>
</section>
