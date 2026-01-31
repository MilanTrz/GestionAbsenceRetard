<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let absentsStudent: any[] = [];
  export let selectedStudentId: string = '';

  const dispatch = createEventDispatcher<{ selectStudent: any }>();

  function selectStudent(row: any) {
    dispatch('selectStudent', row);
  }

  function rowKey(s: any) {
    const id = s?.idEtudiant ?? s?.id ?? '';
    const date = s?.date ?? '';
    return `${id}-${date}`;
  }

  function studentIdOf(s: any) {
    return String(s?.idEtudiant ?? s?.id ?? '');
  }
</script>

<table class="w-full border-collapse text-sm">
  <thead>
    <tr class="border-b bg-slate-50 text-left text-slate-700">
      <th class="px-2 py-1 font-medium">Nom</th>
      <th class="px-2 py-1 font-medium">Date</th>
      <th class="px-2 py-1 font-medium">Justification</th>
    </tr>
  </thead>

  <tbody>
    {#if !absentsStudent || absentsStudent.length === 0}
      <tr>
        <td colspan="3" class="px-2 py-3 text-center text-slate-500">
          Aucune absence pour cette classe
        </td>
      </tr>
    {:else}
      {#each absentsStudent as s (rowKey(s))}
        <tr
          class:selected={studentIdOf(s) === String(selectedStudentId)}
          class="cursor-pointer border-b hover:bg-slate-50"
          on:click={() => selectStudent(s)}
        >
          <td class="px-2 py-1">{s.name}</td>
          <td class="px-2 py-1 whitespace-nowrap">{s.date}</td>
          <td class="px-2 py-1 truncate">
            {s.justification && String(s.justification).trim() ? s.justification : '-'}
          </td>
        </tr>
      {/each}
    {/if}
  </tbody>
</table>

<style>
  .selected {
    background-color: #eef2ff;
    font-weight: 600;
  }
</style>
