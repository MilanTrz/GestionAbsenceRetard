<script lang="ts">
	export let classes: string[] = ["Mathématiques", "Physique", "Anglais"];
	export let selectedClass: string = classes[0];

	const selectClass = (cls: string) => {
		selectedClass = cls;
	};
</script>

<section class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
	<h2 class="text-lg font-semibold text-slate-900">Choisir une classe</h2>
	<div class="flex gap-2 flex-wrap">
		{#each classes as cls}
			<button
				class={`px-3 py-1 rounded-full border ${
					selectedClass === cls ? "bg-slate-900 text-white" : "bg-white text-slate-900"
				}`}
				on:click={() => selectClass(cls)}
			>
				{cls}
			</button>
		{/each}
	</div>
</section>
