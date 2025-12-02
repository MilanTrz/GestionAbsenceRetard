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
    class="w-full min-w-[200px] px-4 py-2.5 pr-10 text-left text-sm bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors relative disabled:opacity-50 disabled:cursor-not-allowed"
    on:click|stopPropagation={toggleDropdown}
    on:keydown|stopPropagation={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        toggleDropdown();
      }
    }}
    {disabled}
  >
    <span class={selectedOption ? "text-gray-900" : "text-gray-500"}>
      {selectedOption || placeholder}
    </span>
    <svg 
      class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 transition-transform {isOpen ? 'rotate-180' : ''}"
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24"
    >
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
    </svg>
  </button>

  {#if isOpen && options.length > 0}
    <div class="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
      {#each options as option}
        <button
          type="button"
          class="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer transition-colors first:rounded-t-lg last:rounded-b-lg {selectedOption === option ? 'bg-blue-100 text-blue-700 font-medium' : ''}"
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