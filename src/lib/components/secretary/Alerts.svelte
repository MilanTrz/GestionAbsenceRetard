<script lang="ts">
  import { onMount } from 'svelte';

  type Alert = {
    id: string;
    level: 'red' | 'yellow' | 'blue';
    message: string;
  };

  let loading = false;
  let errorMsg = '';
  let alerts: Alert[] = [];

  function classesFor(level: Alert['level']) {
    if (level === 'red') return { box: 'bg-red-50 border-red-200', icon: 'text-red-500', text: 'text-red-700' };
    if (level === 'yellow') return { box: 'bg-yellow-50 border-yellow-200', icon: 'text-yellow-500', text: 'text-yellow-700' };
    return { box: 'bg-blue-50 border-blue-200', icon: 'text-blue-500', text: 'text-blue-700' };
  }

  function iconFor(level: Alert['level']) {
    if (level === 'red') return 'fa-solid fa-triangle-exclamation';
    if (level === 'yellow') return 'fa-solid fa-clock';
    return 'fa-solid fa-bullhorn';
  }

  async function loadAlerts() {
    loading = true;
    errorMsg = '';

    try {
      const res = await fetch('/secretary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'importantAlerts' })
      });

      if (!res.ok) {
        errorMsg = `Erreur serveur (${res.status})`;
        alerts = [];
        return;
      }

      const data = await res.json();
      alerts = data.alerts ?? [];
    } catch (e: any) {
      errorMsg = String(e);
      alerts = [];
    } finally {
      loading = false;
    }
  }

  onMount(loadAlerts);
</script>

<section class="rounded-2xl border border-slate-200 bg-white shadow-sm">
  <div class="flex items-center justify-between border-b border-slate-200 p-6">
    <h3 class="text-lg font-semibold text-slate-900">Alertes importantes</h3>

    <button
      type="button"
      class="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
      on:click={loadAlerts}
      disabled={loading}
    >
      {#if loading}Chargement...{:else}Rafraichir{/if}
    </button>
  </div>

  {#if errorMsg}
    <div class="p-6 text-sm text-red-700">{errorMsg}</div>
  {/if}

  <div class="p-6 space-y-4">
    {#if loading && alerts.length === 0}
      <div class="text-sm text-slate-500">Chargement...</div>
    {:else if !loading && alerts.length === 0}
      <div class="text-sm text-slate-500">Aucune alerte.</div>
    {:else}
      {#each alerts as a (a.id)}
        {@const c = classesFor(a.level)}
        <div class={`rounded-lg border p-4 ${c.box}`}>
          <div class="flex items-start">
            <i class={`mt-1 mr-3 ${c.icon} ${iconFor(a.level)}`} aria-hidden="true"></i>
            <p class={`text-sm ${c.text}`}>{a.message}</p>
          </div>
        </div>
      {/each}
    {/if}
  </div>
</section>
