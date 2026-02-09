<script lang="ts">
	import { goto } from '$app/navigation';
	import { sessionStore } from '$lib/store/sessionStore';
	import logo from '$lib/assets/headerImage/Vector.svg';
	
	const roleRedirectMap: Record<string, string> = {
		ADMINISTRATEUR: '/admin',
		SECRETAIRE: '/secretary',
		RESPONSABLE: '/manager',
		ENSEIGNANT: '/teacher',
		ETUDIANT: '/student'
	};

	function getRoles(roleValue: string) {
		return roleValue
			.split(',')
			.map((item) => item.trim().toUpperCase())
			.filter(Boolean);
	}

	function goToRole(role: string) {
		const route = roleRedirectMap[role];
		if (route) {
			goto(route);
		}
	}

	async function logout() {
		sessionStore.clear();
		await fetch('/api/logout', { method: 'POST' });
		goto('/login');
	}
</script>

{#if $sessionStore?.userRole}
	{@const roles = getRoles($sessionStore.userRole)}
	<nav class="flex items-center justify-between bg-white px-8 py-4 shadow-sm">
		<div class="flex items-center gap-3">
			<img src={logo} alt="logoHeader" width="30" height="24" />
			<h4 class="text-xl font-bold text-gray-800">
				Gestion des Absences
			</h4>
		</div>
		<div class="flex items-center gap-4">
			{#if roles.length > 0}
				<div class="flex items-center gap-2 rounded-full bg-gray-50 px-2 py-1">
					{#each roles as role}
						<button
							class="rounded-full border border-gray-300 bg-white px-3 py-1 text-sm font-medium text-gray-700 shadow-sm transition hover:border-gray-400 hover:bg-gray-100"
							on:click={() => goToRole(role)}
						>
							{role}
						</button>
					{/each}
				</div>
			{/if}
			<p class="text-sm font-medium text-gray-700">{$sessionStore.userName}</p>
			<button
				class="rounded-lg bg-purple-600 px-4 py-2 text-white shadow-sm transition hover:bg-purple-700"
				on:click={logout}>Se deconnecter</button
			>
		</div>
	</nav>
{/if}
