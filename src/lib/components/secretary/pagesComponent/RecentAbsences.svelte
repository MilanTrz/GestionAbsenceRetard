<script lang="ts">
  import { onMount } from 'svelte';

  type RecentAbsence = {
    idAbsence: string;
    idEtudiant: string;
    idUtilisateur: string;
    studentName: string;
    date: string;
    module: string;
    justificatif: string;
    statut: 'Urgence' | 'A verifier' | 'OK' | string;
    action: 'Valider' | 'Archiver' | string;
  };

  let loading = false;
  let errorMsg = '';
  let recentAbsences: RecentAbsence[] = [];

  function badgeClasses(statut: string) {
    if (statut === 'Urgence') return 'bg-red-100 text-red-800';
    if (statut === 'A verifier') return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  }

  async function loadRecentAbsences() {
    loading = true;
    errorMsg = '';

    try {
      const res = await fetch('/secretary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'recentAbsences', limit: 50 })
      });

      if (!res.ok) {
        errorMsg = `Erreur serveur (${res.status})`;
        recentAbsences = [];
        return;
      }

      const data = await res.json();
      recentAbsences = data.recentAbsences ?? [];
    } catch (e: any) {
      errorMsg = String(e);
      recentAbsences = [];
    } finally {
      loading = false;
    }
  }

  onMount(loadRecentAbsences);
</script>

<section class="rounded-2xl border border-slate-200 bg-white shadow-sm">
  <div class="flex items-center justify-between border-b border-slate-200 p-6">
    <h3 class="text-lg font-semibold text-slate-900">Absences recentes a traiter</h3>

    <button
      type="button"
      class="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
      on:click={loadRecentAbsences}
      disabled={loading}
    >
      {#if loading}Chargement...{:else}Rafraichir{/if}
    </button>
  </div>

  {#if errorMsg}
    <div class="p-6 text-sm text-red-700">{errorMsg}</div>
  {/if}

  <div class="overflow-x-auto">
    <table class="min-w-full divide-y divide-slate-200">
      <thead class="bg-slate-50">
        <tr>
          <th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">Etudiant</th>
          <th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">Date</th>
          <th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">Module</th>
          <th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">Justificatif</th>
          <th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">Statut</th>
          <th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">Action</th>
        </tr>
      </thead>

      <tbody class="divide-y divide-slate-200 bg-white">
        {#if loading && recentAbsences.length === 0}
          <tr>
            <td class="px-6 py-4 text-sm text-slate-500" colspan="6">Chargement...</td>
          </tr>
        {:else if !loading && recentAbsences.length === 0}
          <tr>
            <td class="px-6 py-4 text-sm text-slate-500" colspan="6">Aucune absence.</td>
          </tr>
        {:else}
          {#each recentAbsences as a (a.idAbsence)}
            <tr>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                {a.studentName}
                <div class="mt-1 text-xs text-slate-500">idUtilisateur: {a.idUtilisateur}</div>
              </td>

              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{a.date}</td>

              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                {a.module || '-'}
              </td>

              <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                {a.justificatif || '-'}
              </td>

              <td class="px-6 py-4 whitespace-nowrap">
                <span class={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClasses(a.statut)}`}>
                  {a.statut}
                </span>
              </td>

              <td class="px-6 py-4 whitespace-nowrap text-sm">
                <button
                  type="button"
                  class={`font-medium ${a.action === 'Archiver' ? 'text-green-600 hover:text-green-900' : 'text-blue-600 hover:text-blue-900'}`}
                  on:click={() => console.log('todo action', a)}
                >
                  {a.action}
                </button>
              </td>
            </tr>
          {/each}
        {/if}
      </tbody>
    </table>
  </div>
</section>
