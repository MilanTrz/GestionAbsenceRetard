<script lang="ts">
	import { goto } from '$app/navigation';
	import { sessionStore } from '$lib/store/sessionStore';
	import logo from '$lib/assets/headerImage/Vector.svg';
	async function logout() {
		sessionStore.clear();
		await fetch('/api/logout', { method: 'POST' });
		goto('/login');
	}
</script>

{#if $sessionStore?.userRole}
	<nav class="flex items-center justify-between bg-white px-8 py-4 shadow-sm">
		<div class="flex items-center gap-3">
			<img src={logo} alt="logoHeader" width="30" height="24" />
			<h4 class="text-xl font-bold text-gray-800">
				Gestion des Absences - {$sessionStore.userRole}
			</h4>
		</div>
		<div class="flex items-center gap-3">
			<p>{$sessionStore.userName}</p>
			<button
				class="rounded-lg bg-purple-600 px-4 py-2 text-white transition hover:bg-purple-700"
				on:click={logout}>Se deconnecter</button
			>
		</div>
	</nav>
{/if}
