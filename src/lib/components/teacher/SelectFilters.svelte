<script context="module" lang="ts">
	export type Option = { id: string; label: string };
</script>

<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import StudentSearch from '$lib/components/teacher/TeacherStudentSearchBar.svelte';

	export let classes: Option[] = [];
	export let courses: Option[] = [];
	export let seances: Option[] = [];

	export let selectedClass = '';
	export let selectedCourse = '';
	export let selectedSeance = '';

  const dispatch = createEventDispatcher<{
    groupChange: string;
    courseChange: string;
    seanceChange: string;
    selectStudent: { idEtudiant: string };
  }>();

  function onGroupChange() { dispatch('groupChange', selectedClass); }
  function onCourseChange() { dispatch('courseChange', selectedCourse); }
  function onSeanceChange() { dispatch('seanceChange', selectedSeance); }
</script>

<div class="mb-4 rounded-md border border-slate-200 bg-white p-3 shadow-sm">
	<div class="grid grid-cols-1 gap-3 md:grid-cols-3">
		<div>
			<label class="mb-1 block text-xs font-medium text-slate-600"> Groupe </label>
			<select
				bind:value={selectedClass}
				on:change={onGroupChange}
				class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
			>
				{#each classes as c (c.id)}
					<option value={c.id}>{c.label}</option>
				{/each}
			</select>
		</div>

    <div>
      <label class="mb-1 block text-xs font-medium text-slate-600">Groupe</label>
      <select
        bind:value={selectedClass}
        on:change={onGroupChange}
        class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
      >
        {#each classes as c (c.id)}
          <option value={c.id}>{c.label}</option>
        {/each}
      </select>
    </div>

    <div>
      <label class="mb-1 block text-xs font-medium text-slate-600">Cours</label>
      <select
        bind:value={selectedCourse}
        on:change={onCourseChange}
        disabled={!courses.length}
        class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none disabled:bg-slate-100"
      >
        <option value="">Tous les cours</option>
        {#each courses as c (c.id)}
          <option value={c.id}>{c.label}</option>
        {/each}
      </select>
    </div>

    <div>
      <label class="mb-1 block text-xs font-medium text-slate-600">Séance</label>
      <select
        bind:value={selectedSeance}
        on:change={onSeanceChange}
        disabled={!seances.length}
        class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none disabled:bg-slate-100"
      >
        <option value="">Toutes les séances</option>
        {#each seances as s (s.id)}
          <option value={s.id}>{s.label}</option>
        {/each}
      </select>
    </div>

  </div>

  <div class="mt-3">
    <StudentSearch
      {selectedClass}
      {selectedCourse}
      {selectedSeance}
      on:selectStudent={(e) => dispatch('selectStudent', e.detail)}
    />
  </div>
</div>
