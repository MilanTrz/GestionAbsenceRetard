<script lang="ts">
	import { onMount } from 'svelte';

	let classes: string[] = [];

	let loading = true;
	let error = '';

	onMount(async () => {
		try {
			const res = await fetch('/api/edt');

			const data = await res.json();

			if (!res.ok) {
				error = data.error ?? 'Erreur';
				return;
			}

			classes = data.classes ?? [];
		} catch (e: any) {
			error = String(e);
		} finally {
			loading = false;
		}
	});
</script>

<section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
	<h2 class="mb-4 text-lg font-semibold text-slate-900">
		Liste des classes ADE
	</h2>

	{#if loading}
		<p class="text-sm text-slate-500">
			Chargement...
		</p>

	{:else if error}
		<div class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
			{error}
		</div>

	{:else if classes.length === 0}
		<p class="text-sm text-slate-500">
			Aucune classe trouvée.
		</p>

	{:else}
		<ul class="space-y-2">
			{#each classes as classe}
				<li class="rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700">
					{classe}
				</li>
			{/each}
		</ul>
	{/if}
</section>