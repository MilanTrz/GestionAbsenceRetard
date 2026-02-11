<script lang="ts">
	export let label: string;
	export let value: string | number;
	export let comparison: string | undefined = undefined;
	export let iconClass: string = '';
	export let iconBg = 'bg-slate-50 text-slate-600';
	export let iconRing = 'ring-slate-100';
	export let detail: string | undefined = undefined;
	export let progress: number | undefined = undefined;
	export let progressColor = 'bg-slate-900';

	let hasDetailSlot = false;
	let normalizedProgress: number | undefined;

	$: hasDetailSlot = !!$$slots?.detail;
	$: normalizedProgress = progress === undefined ? undefined : Math.min(100, Math.max(0, progress));
</script>

<article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
	<div class="flex items-start justify-between">
		<div>
			<p class="text-sm text-slate-500">{label}</p>
			<p class="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
		</div>
		<div class={`rounded-2xl ${iconBg} ${iconRing} p-3 ring-4`}>
			<i class={`fa-fw text-xl ${iconClass}`} aria-hidden="true"></i>
		</div>
	</div>
	{#if comparison}
		<p class="mt-3 text-sm text-slate-500">{comparison}</p>
	{/if}
	{#if detail || hasDetailSlot || normalizedProgress !== undefined}
		<div class="mt-4 space-y-2">
			{#if detail}
				<p class="text-sm font-medium text-slate-600">{detail}</p>
			{/if}
			<slot name="detail" />
			{#if normalizedProgress !== undefined}
				<div class="h-2 rounded-full bg-slate-100">
					<div
						class={`h-full rounded-full ${progressColor}`}
						style={`width: ${normalizedProgress}%`}
					></div>
				</div>
			{/if}
		</div>
	{/if}
</article>
