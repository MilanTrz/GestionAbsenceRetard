<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import Header from '$lib/components/header.svelte';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { sessionStore } from '$lib/store/sessionStore';
	import { resolve } from '$app/paths';
	onMount(async () => {
		const session = sessionStore.get();
		const remember = sessionStore.getRemember();
		if (!session && !remember) {
			const res = await fetch('/api/auth/check');
			if (res.ok) {
				const data = await res.json();
				if (data.user) {
					await fetch('/api/logout', { method: 'POST' });
					goto(resolve('/login'));
				}
			}
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Gestion Absences / Retards</title>
</svelte:head>

<div class="flex h-screen flex-col">
	<Header />
	<main class="flex-1">
		<slot />
	</main>
</div>
