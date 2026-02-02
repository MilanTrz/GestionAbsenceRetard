<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let absentsStudent: any[] = [];
  export let selectedStudentId: string = '';

  const dispatch = createEventDispatcher();

  function pick(s: any) {
    dispatch('selectStudent', s);
  }
</script>

{#if !absentsStudent || absentsStudent.length === 0}
  <div class="text-sm text-slate-500">Aucun absent.</div>
{:else}
  <table class="min-w-full divide-y divide-slate-200">
    <thead class="bg-slate-50">
      <tr>
        <th class="px-3 py-2 text-left text-sm">Nom</th>
        <th class="px-3 py-2 text-left text-sm">Date</th>
        <th class="px-3 py-2 text-left text-sm">Justification</th>
      </tr>
    </thead>

    <tbody class="divide-y bg-white">
      {#each absentsStudent as s (s.idAbsence ?? `${s.idEtudiant}-${s.date}`)}
        <tr
          class="cursor-pointer hover:bg-slate-50"
          class:bg-slate-100={String(s.idEtudiant) === String(selectedStudentId)}
          on:click={() => pick(s)}
        >
          <td class="px-3 py-2 text-sm">{s.name}</td>
          <td class="px-3 py-2 text-sm">{s.date}</td>
          <td class="px-3 py-2 text-sm">{s.justification || '-'}</td>
        </tr>
      {/each}
    </tbody>
  </table>
{/if}
