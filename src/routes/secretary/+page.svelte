<script lang="ts">
  import { page } from '$app/stores';

  import Dashboard from '$lib/components/secretary/pages/Dashboard.svelte';
  import Students from '$lib/components/secretary/pages/Students.svelte';
  import Absences from '$lib/components/secretary/pages/Absences.svelte';
  import Justificatifs from '$lib/components/secretary/pages/Justificatifs.svelte';
  import Alertes from '$lib/components/secretary/pages/Alertes.svelte';
  import DS from '$lib/components/secretary/pages/DS.svelte';
  import Statistics from '$lib/components/secretary/pages/Statistics.svelte';
  import Settings from '$lib/components/secretary/pages/Settings.svelte';

  const components: Record<string, any> = {
    dashboard: Dashboard,
    students: Students,
    absences: Absences,
    justificatifs: Justificatifs,
    alertes: Alertes,
    ds: DS,
    statistics: Statistics,
    settings: Settings
  };

  $: currentCategory = $page.url.searchParams.get('cat') || 'dashboard';
  $: CurrentComponent = components[currentCategory] || Dashboard;
</script>

<div class="p-6">
  <svelte:component this={CurrentComponent} />
</div>
