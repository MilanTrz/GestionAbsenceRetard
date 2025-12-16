<script lang="ts">
	import { dashboardMock } from "$lib/mocks/dashboardMock";
	import type { Class } from "$lib/mocks/dashboardMock";

	export let classes: Class[] = dashboardMock.classes;
	export let selectedClass: string = classes[0]?.id ?? "";

	function handleChange(event: Event) {
		selectedClass = (event.target as HTMLSelectElement).value;
	}
</script>

<div class="mb-4">
	<label class="block text-sm font-medium text-slate-700 mb-1">Sélectionner une classe :</label>
	<select bind:value={selectedClass} on:change={handleChange} class="mt-1 block w-full rounded-md border border-slate-300 bg-white py-2 px-3 shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
		{#each classes as c}
			<option value={c.id}>{c.label}</option>
		{/each}
	</select>
</div>
