<script lang="ts">
	export let label: string;
	export let tooltip: string;
	export let htmlFor: string = '';

	let showTooltip = false;
</script>

<label
	for={htmlFor}
	class="relative inline-flex items-center gap-2 text-sm font-semibold text-slate-700"
>
	{label}
	<!-- svelte-ignore a11y-no-static-element-interactions -->
	<span
		class="inline-flex cursor-help items-center gap-1 border-b border-dotted border-slate-400 text-xs text-slate-500 hover:border-slate-600 hover:text-slate-700"
		on:mouseenter={() => (showTooltip = true)}
		on:mouseleave={() => (showTooltip = false)}
	>
		(optionnel)
		<i class="fa-solid fa-info-circle text-[10px]"></i>
	</span>
	{#if showTooltip}
		<div
			class="absolute top-full left-0 z-10 mt-1 w-64 rounded-lg border border-slate-200 bg-white p-3 text-xs font-normal text-slate-600 shadow-lg"
		>
			{tooltip}
		</div>
	{/if}
</label>
