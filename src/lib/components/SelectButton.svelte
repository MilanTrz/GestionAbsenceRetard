<script lang="ts">
	export let options: Array<{ id: string; label: string }> = [];
	export let selected: { id: string; label: string } | null = null;
	export let placeholder: string = 'Sélectionner une option';
	export let onSelect: (option: { id: string; label: string }) => void = () => {};
	export let disabled: boolean = false;

	let isOpen = false;

	const handleSelect = (option: { id: string; label: string }) => {
		if (disabled) return;
		selected = option;
		isOpen = false;
		onSelect(option);
	};

	const handleButtonClick = (event: MouseEvent) => {
		if (disabled) return;
		event.stopPropagation();
		isOpen = !isOpen;
	};

	const handleOptionClick = (event: MouseEvent, option: { id: string; label: string }) => {
		event.stopPropagation();
		handleSelect(option);
	};
</script>

<svelte:window on:click={() => (isOpen = false)} />

<div class="relative">
	<button
		type="button"
		class="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-slate-200"
		aria-haspopup="listbox"
		aria-expanded={isOpen}
		{disabled}
		on:click={handleButtonClick}
	>
		{selected?.label || placeholder}
		<svg
			class={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
			viewBox="0 0 20 20"
			fill="none"
			stroke="currentColor"
			stroke-width="1.5"
		>
			<path d="m6 8 4 4 4-4" stroke-linecap="round" stroke-linejoin="round" />
		</svg>
	</button>
	{#if isOpen}
		<div
			class="absolute right-0 z-10 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1 text-sm shadow-lg"
		>
			{#each options as option}
				<button
					type="button"
					class={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-medium ${
						option.id === selected?.id
							? 'bg-slate-100 text-slate-900'
							: 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
					}`}
					on:click={(e) => handleOptionClick(e, option)}
				>
					{option.label}
					{#if option.id === selected?.id}
						<svg
							viewBox="0 0 20 20"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
							class="h-4 w-4 text-slate-900"
						>
							<path d="m6 10 2 2 6-6" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					{/if}
				</button>
			{/each}
		</div>
	{/if}
</div>
