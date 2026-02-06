<script lang="ts">
  import { page } from '$app/stores';

const categories = [
  { id: 'dashboard', icon: 'fa-chart-line', label: 'Tableau de bord' },
  { id: 'students', icon: 'fa-user-graduate', label: 'Étudiants' },
  { id: 'absences', icon: 'fa-calendar-xmark', label: 'Absences / Retards' },
  { id: 'justificatifs', icon: 'fa-file-lines', label: 'Justificatifs' },
  { id: 'alertes', icon: 'fa-triangle-exclamation', label: 'Alertes' },
  { id: 'ds', icon: 'fa-pen-to-square', label: 'DS à gérer' },
  { id: 'statistics', icon: 'fa-chart-bar', label: 'Statistiques' },
  { id: 'settings', icon: 'fa-gear', label: 'Paramètres' }
];

$: currentCategory = $page.url.searchParams.get('cat') || 'dashboard';

  $: currentPath = $page.url.pathname;
</script>

<div class="flex h-full bg-gray-50">
	<aside class="h-full w-52 flex-shrink-0 border-r border-gray-200 bg-gray-50">
		<nav class="flex-1 px-3 py-4">
			<ul class="space-y-1">
				{#each categories as cat}
					<li>
						<a
                            href="/secretary?cat={cat.id}"
							class="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 transition-colors
  {currentCategory === cat.id
    ? 'bg-indigo-600 text-white'
    : 'text-slate-700 hover:bg-slate-100'}"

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
		<slot />
	</main>
</div>

<style>
	:global(body) {
		margin: 0;
		padding: 0;
	}
</style>
