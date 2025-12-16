<script lang="ts">
	import type { Reason } from '$lib/models/Reason';
	import Modal from '../modal.svelte';
	let alertDelay: number;
	let justificationDeadline: number;
	let delayThreshold: number;
	let authorizedReason: Reason[] = [
		{ id: 1, label: 'Maladie' },
		{ id: 2, label: 'Transport' }
	];
    console.log(authorizedReason)
	let isModalReason: boolean = false;
	let labelReason: string = '';
	async function saveSettings() {
		await fetch('/api/Settings/saveSettings', {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				alertDelay,
				justificationDeadline,
				delayThreshold
			})
		});
	}
	function removeReason(reasonId: number) {
		authorizedReason = authorizedReason.filter((m) => m.id !== reasonId);
	}
	function addReason() {
		isModalReason = true;
	}
	function handleClose() {
		isModalReason = false;
	}
	function handleSaveReason() {
		const newId = authorizedReason[authorizedReason.length - 1]?.id + 1;
		authorizedReason.push({ id: newId, label: labelReason });
        authorizedReason = authorizedReason
		labelReason = '';
		isModalReason = false;
	}
</script>

<section class="max-w-2xl rounded-lg border border-gray-200 bg-white p-6">
	<div class="mb-6 flex items-start justify-between">
		<div class="mb-1 flex items-center gap-2">
			<h4 class="text-lg font-semibold text-gray-900">Réglages Système</h4>
		</div>

		<button
			on:click={saveSettings}
			class="inline-flex items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="16"
				height="16"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
				<polyline points="17 21 17 13 7 13 7 21" />
				<polyline points="7 3 7 8 15 8" />
			</svg>
			Sauvegarder
		</button>
	</div>

	<div class="mb-6 space-y-4">
		<div>
			<label for="alertDelay" class="mb-1.5 block text-sm font-medium text-gray-700">
				Seuil d'alerte retards
			</label>
			<input
				id="alertDelay"
				type="number"
				bind:value={alertDelay}
				placeholder="3"
				class="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>

		<div>
			<label for="justificationDeadline" class="mb-1.5 block text-sm font-medium text-gray-700">
				Délai justification (jours)
			</label>
			<input
				id="justificationDeadline"
				type="number"
				bind:value={justificationDeadline}
				placeholder="3"
				class="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>

		<div>
			<label for="delayThreshold" class="mb-1.5 block text-sm font-medium text-gray-700">
				Seuil de retard
			</label>
			<input
				id="delayThreshold"
				type="text"
				bind:value={delayThreshold}
				placeholder="10%"
				class="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>
	</div>

	<div>
		<p class="mb-3 text-sm font-medium text-gray-700">Types de motifs</p>
		<div class="flex flex-wrap items-center gap-2">
			{#each authorizedReason as reason}
				<div
					class="inline-flex items-center gap-2 rounded-md bg-gray-100 px-3 py-1.5 text-sm text-gray-700"
				>
					<span>{reason.label}</span>
					<button
						class="rounded p-0.5 transition-colors hover:bg-gray-200"
						on:click={() => removeReason(reason.id)}
						aria-label="Retirer {reason.label}"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
							class="text-gray-500"
						>
							<line x1="18" y1="6" x2="6" y2="18" />
							<line x1="6" y1="6" x2="18" y2="18" />
						</svg>
					</button>
				</div>
			{/each}

			<button
				class="inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:bg-gray-100"
				on:click={addReason}
				aria-label="Ajouter un motif"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="18"
					height="18"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="text-gray-600"
				>
					<line x1="12" y1="5" x2="12" y2="19" />
					<line x1="5" y1="12" x2="19" y2="12" />
				</svg>
			</button>
		</div>
	</div>
</section>
<Modal
	openModal={isModalReason}
	onClose={handleClose}
	onSave={handleSaveReason}
	title="Ajouter un nouveau motif"
>
	<div class="flex flex-col gap-4">
		<div class="flex flex-col gap-1.5">
			<label for="labelReason" class="text-sm font-medium text-gray-700">Nom du Motif</label>
			<input
				id="labelReason"
				type="text"
				bind:value={labelReason}
				placeholder="******"
				class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>
	</div>
</Modal>
