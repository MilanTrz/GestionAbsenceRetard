<script lang="ts">
    export let message = 'Voulez-vous vraiment effectuer cette opération ?';
    export let cancelLabel = "Annuler l'opération";
    export let confirmLabel = "Confirmer l'opération";
    export let disabled = false;

    export let onCancel: () => void = () => {};
    export let onConfirm: () => void = () => {};

    function handleCancel() {
        onCancel();
    }

    function handleConfirm() {
        if (disabled) return;

        onConfirm();
    }
</script>

<div
    class="bg-opacity-50 fixed inset-0 z-40 backdrop-blur transition-opacity"
    on:click={onCancel}
    on:keydown={(e) => e.key === 'Escape' && onCancel()}
    role="button"
    tabindex="0"
></div>

<div class="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div
        class="w-full max-w-md overflow-hidden rounded-lg bg-white shadow-xl"
        on:click|stopPropagation
        on:keydown|stopPropagation
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        tabindex="-1"
    >
        <div class="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <h4 id="confirm-title" class="text-xl font-semibold text-gray-800">{message}</h4>

            <button
                on:click={onCancel}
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

        <div class="flex items-center justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
            <button
                type="button"
                class="rounded-md border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 transition-colors hover:bg-gray-50"
                on:click={handleCancel}
            >
                {cancelLabel}
            </button>

            <button
                type="button"
                class="rounded-md bg-blue-600 px-4 py-2 font-medium text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                on:click={handleConfirm}
                {disabled}
            >
                {confirmLabel}
            </button>
        </div>
    </div>
</div>