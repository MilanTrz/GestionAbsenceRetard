<script lang="ts">
	import { goto } from '$app/navigation';
	import { sessionStore } from '$lib/store/sessionStore';
	import logo from '$lib/assets/headerImage/Vector.svg';
	import { resolve } from '$app/paths';
	
	let isMenuOpen = false;
	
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
			isMenuOpen = false;
			goto(resolve(route));
		}
	}

	async function logout() {
		sessionStore.clear();
		await fetch('/api/logout', { method: 'POST' });
		goto(resolve('/login'));
	}
</script>

{#if $sessionStore?.userRole}
	{@const roles = getRoles($sessionStore.userRole)}
	<nav class="bg-white px-4 py-3 shadow-sm lg:px-8 lg:py-4">
		<div class="hidden lg:flex items-center justify-between gap-4">
			<div class="flex items-center gap-3">
				<img src={logo} alt="logoHeader" width="30" height="24" />
				<h4 class="text-xl font-bold text-gray-800">
					Gestion des Absences
				</h4>
			</div>
			<div class="flex items-center gap-4">
				{#if roles.length > 0}
					<div class="flex flex-wrap items-center gap-2 rounded-full bg-gray-50 px-2 py-1">
						{#each roles as role (role)}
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
		</div>
		<div class="lg:hidden">
			<div class="flex items-center justify-between">
				<div class="flex items-center gap-3">
					<img src={logo} alt="logoHeader" width="30" height="24" />
					<h4 class="text-lg font-bold text-gray-800">
						Gestion des Absences
					</h4>
				</div>
				<button
					class="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-100"
					on:click={() => (isMenuOpen = !isMenuOpen)}
				>
					☰ Menu
				</button>
			</div>
			
			{#if isMenuOpen}
				<div class="mt-3 rounded-lg border border-gray-300 bg-white shadow-lg">
					{#if roles.length > 0}
						<div class="border-b border-gray-200">
							{#each roles as role (role)}
								<button
									class="block w-full text-left px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition first:rounded-t-lg"
									on:click={() => goToRole(role)}
								>
									{role}
								</button>
							{/each}
						</div>
					{/if}
					<div class="px-4 py-2 text-sm font-medium text-gray-700 border-b border-gray-200">
						{$sessionStore.userName}
					</div>
					<button
						class="block w-full text-left px-4 py-2 text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 transition rounded-b-lg"
						on:click={logout}
					>
						Se deconnecter
					</button>
				</div>
			{/if}
		</div>
	</nav>
{/if}

<style>
</style>
