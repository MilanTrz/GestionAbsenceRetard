<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import Header from '$lib/components/header.svelte';
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Gestion Absences / Retards</title>
</svelte:head>

<div class="flex h-screen flex-col">
	<Header />
	<main class="flex-1 overflow-hidden">
		<slot />
	</main>
</div>
