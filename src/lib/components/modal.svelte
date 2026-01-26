<script lang="ts">
	export let openModal: boolean;
	export let onClose: () => void;
	export let onSave: (() => void) | undefined = undefined;
	export let title: string = 'Modal';
	export let showActions: boolean = true;
</script>

{#if openModal}
	<div
		class="bg-opacity-50 fixed inset-0 z-40 backdrop-blur transition-opacity"
		on:click={onClose}
		on:keydown={(e) => e.key === 'Escape' && onClose()}
		role="button"
		tabindex="0"
	></div>

	<div class="fixed inset-0 z-50 flex items-center justify-center p-4">
		<div
			class="max-h-[90vh] w-full max-w-md overflow-hidden rounded-lg bg-white shadow-xl"
			on:click|stopPropagation
			on:keydown|stopPropagation
			role="dialog"
			aria-modal="true"
			tabindex="-1"
		>
			<div class="flex items-center justify-between border-b border-gray-200 px-6 py-4">
				<h2 class="text-xl font-semibold text-gray-800">{title}</h2>
				<button
					on:click={onClose}
					class="rounded-full p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
					aria-label="Fermer"
				>
					<svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M6 18L18 6M6 6l12 12"
						/>
					</svg>
				</button>
			</div>

			<div class="max-h-[calc(90vh-140px)] overflow-y-auto px-6 py-4">
				<slot></slot>
			</div>

			{#if showActions}
				<div
					class="flex items-center justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4"
				>
					<button
						on:click={onClose}
						class="rounded-md border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 transition-colors hover:bg-gray-50"
					>
						Annuler
					</button>
					<button
						on:click={() => {
							if (onSave) onSave();
						}}
						class="rounded-md bg-blue-600 px-4 py-2 font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
					>
						Enregistrer
					</button>
				</div>
			{/if}
		</div>
	</div>
{/if}
