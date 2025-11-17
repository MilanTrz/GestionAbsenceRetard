<script lang="ts">
	import { page } from '$app/stores';
	import Dashboard from './components/Dashboard.svelte';
	import Absences from './components/Absences.svelte';
	import Justificatifs from './components/Justificatifs.svelte';
	import Declare from './components/Declare.svelte';
	import Statistics from './components/Statistics.svelte';
	import Settings from './components/Settings.svelte';

	let currentCategory = $derived($page.url.searchParams.get('cat') || 'dashboard');

	const components: Record<string, any> = {
		dashboard: Dashboard,
		absences: Absences,
		justificatifs: Justificatifs,
		declare: Declare,
		statistics: Statistics,
		settings: Settings
	};

	let CurrentComponent = $derived(components[currentCategory] || Dashboard);
</script>

<div class="p-6">
	<CurrentComponent />
</div>
