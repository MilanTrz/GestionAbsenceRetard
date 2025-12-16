<script lang="ts">
	import { goto } from '$app/navigation';
	import { sessionStore } from '$lib/store/sessionStore'
	let session = sessionStore.get();
	let userName: string | null = session ? session.userName : null;
	let userRole: string | null = session ? session.userRole : null;
	async function logout() {
		sessionStore.clear();
		await fetch('/api/logout', { method: 'POST' });
		window.setTimeout(() => {
			goto('/login');
		});
	}
</script>
{#if userRole}
<nav class="flex items-center justify-between bg-white px-8 py-4 shadow-sm">
    <div class="flex items-center gap-3">
        <img src="/src/lib/assets/headerImage/Vector.svg" alt="logoHeader" width="30" height="24">
        <h4 class="text-xl font-bold text-gray-800">Gestion des Absences - {userRole}</h4>   
    </div>
    <div class="flex items-center gap-3">
        <p>{userName}</p>
        <button class="rounded-lg bg-purple-600 px-4 py-2 text-white transition hover:bg-purple-700" onclick={logout}>Se deconnecter</button>
    </div>
</nav>
{/if}
