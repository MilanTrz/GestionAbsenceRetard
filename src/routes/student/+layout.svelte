<script lang="ts">
	import { page } from '$app/stores';
	import { resolve } from '$app/paths';

	let { children } = $props();

	const categories = [
		{ id: 'dashboard', icon: 'fa-chart-line', label: 'Tableau de bord' },
		{ id: 'absences', icon: 'fa-calendar-xmark', label: 'Mes absences et retards' },
		{ id: 'justificatifs', icon: 'fa-file-medical', label: 'Justificatifs' },
		{ id: 'declare', icon: 'fa-plus-circle', label: 'Déclarer une absence' },
		{ id: 'statistics', icon: 'fa-chart-bar', label: 'Statistiques personnelles' },
		{ id: 'settings', icon: 'fa-cog', label: 'Paramètres' }
	];

	let currentCategory = $derived($page.url.searchParams.get('cat') || 'dashboard');
</script>

<div class="flex h-full bg-gray-50">
	<aside class="h-full w-52 shrink-0 border-r border-gray-200 bg-gray-50">
		<nav class="flex-1 px-3 py-4">
			<ul class="space-y-1">
				{#each categories as cat (cat.id)}
					<li>
						<a
							href={resolve(`/student?cat=${cat.id}`)}
							class="flex cursor-pointer items-center space-x-3 rounded-md px-3 py-2 {currentCategory ===
							cat.id
								? 'bg-gray-900 text-white'
								: 'text-gray-700 hover:bg-gray-100'}"
						>
							<i class={`fa-solid ${cat.icon}`}></i>
							<span>{cat.label}</span>
						</a>
					</li>
				{/each}
			</ul>
		</nav>
	</aside>

	<!-- Contenu principal -->
	<main class="flex-1 overflow-auto">
		{@render children()}
	</main>
</div>

<style>
	:global(body) {
		margin: 0;
		padding: 0;
	}
</style>
