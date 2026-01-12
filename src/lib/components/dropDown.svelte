<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	export let options: string[] = [];
	export let selectedOption: string = '';
	export let placeholder: string = 'Select an option';
	export let disabled: boolean = false;
	let isOpen: boolean = false;

	const dispatch = createEventDispatcher();

	function selectOption(option: string): void {
		selectedOption = option;
		isOpen = false;
		dispatch('change', { selectedOption: option });
	}

	function toggleDropdown(): void {
		if (!disabled) {
			isOpen = !isOpen;
		}
	}
	function handleClickOutside(event: MouseEvent): void {
		const target = event.target as HTMLElement;
		if (!target.closest('.dropdown-container')) {
			isOpen = false;
		}
	}
</script>

<svelte:window on:click={handleClickOutside} />

<div class="dropdown-container relative inline-block w-full">
	<button
		class="relative w-full min-w-[200px] rounded-lg border border-gray-300 bg-white px-4 py-2.5 pr-10 text-left text-sm transition-colors hover:bg-gray-50 focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
		on:click|stopPropagation={toggleDropdown}
		on:keydown|stopPropagation={(e) => {
			if (e.key === 'Enter' || e.key === ' ') {
				toggleDropdown();
			}
		}}
		{disabled}
	>
		<span class={selectedOption ? 'text-gray-900' : 'text-gray-500'}>
			{selectedOption || placeholder}
		</span>
		<svg
			class="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-gray-400 transition-transform {isOpen
				? 'rotate-180'
				: ''}"
			fill="none"
			stroke="currentColor"
			viewBox="0 0 24 24"
		>
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
		</svg>
	</button>

	{#if isOpen && options.length > 0}
		<div
			class="absolute z-50 mt-2 max-h-60 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg"
		>
			{#each options as option}
				<button
					type="button"
					class="w-full cursor-pointer px-4 py-2.5 text-left text-sm text-gray-700 transition-colors first:rounded-t-lg last:rounded-b-lg hover:bg-blue-50 hover:text-blue-700 {selectedOption ===
					option
						? 'bg-blue-100 font-medium text-blue-700'
						: ''}"
					on:click|stopPropagation={() => selectOption(option)}
					on:keydown|stopPropagation={(e) => {
						if (e.key === 'Enter') {
							selectOption(option);
						}
					}}
				>
					{option}
				</button>
			{/each}
		</div>
	{/if}
</div>
