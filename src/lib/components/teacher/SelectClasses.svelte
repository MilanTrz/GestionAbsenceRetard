<script context="module" lang="ts">
  export type Class = { id: string; label: string };
</script>

<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let classes: Class[] = [];
  export let selectedClass: string = '';

  const dispatch = createEventDispatcher<{ change: string }>();

  function handleSelectChange() {
    dispatch('change', selectedClass);
  }
</script>

<div class="mb-4">
  <label for="class-select" class="mb-1 block text-sm font-medium text-slate-700">
    Sélectionner une classe :
  </label>

  <select
    id="class-select"
    bind:value={selectedClass}
    on:change={handleSelectChange}
    class="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none sm:text-sm"
  >
    {#each classes as c (c.id)}
      <option value={c.id}>{c.label}</option>
    {/each}
  </select>
</div>
