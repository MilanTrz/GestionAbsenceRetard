<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import Header from '$lib/components/header.svelte';
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { sessionStore } from '$lib/store/sessionStore';
	onMount(async () => {
		const session = sessionStore.get();
		if (session) {
			return;
		}

		const res = await fetch('/api/auth/check');
		if (!res.ok) {
			return;
		}

		const data = await res.json();
		if (data.user) {
			sessionStore.set(data.user, { remember: sessionStore.getRemember() });
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Gestion Absences / Retards</title>
</svelte:head>

<div class="flex h-screen flex-col">
	{#if $page.url.pathname !== '/password-init'}
		<Header />
	{/if}
	<main class="flex-1">
		<slot />
	</main>
</div>
