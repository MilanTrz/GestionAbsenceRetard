<script lang="ts">
	import Modal from '$lib/components/modal.svelte';
	import ConfirmBox from '$lib/components/ConfirmBox.svelte';
	import { onMount } from 'svelte';
	let alertDelay: number;
	let justificationDeadline: number;
	let delayThreshold: number;
	let authorizedReason: string[] = [];
	let isModalReason: boolean = false;
	let confirmBoxSaveSettings: boolean = false;
	let labelReason: string = '';


	async function getSettings(){
		try{
			const response = await fetch('/api/settings',{
				method:'GET',
				headers:{'Content-Type':'application/json'}
			});
			const data = await response.json();
			alertDelay = data.alertDelay;
			justificationDeadline = data.justificationDeadline;
			delayThreshold = data.delayThreshold;
			
		}catch (e) {
			console.error('getSettings error', e);
		}
	}



	async function saveSettings() {
		confirmBoxSaveSettings = false;
		await fetch('/api/settings', {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				alertDelay,
				justificationDeadline,
				delayThreshold
			})
		});
	}

	function openSaveSettingsConfirm() {
		confirmBoxSaveSettings = true;
	}

	function cancelConfirmBox() {
		confirmBoxSaveSettings = false;
	}

	async function getAllReasons() {
		try {
			const response = await fetch('/api/reasons', {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});
			const data = await response.json();
			authorizedReason = data.reasons ?? [];
		} catch (e) {
			console.error('getAllReasons error', e);
		}
	}
	async function removeReason(reason: string) {
		try {
			const response = await fetch('/api/reasons', {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ reason })
			});

			if (response.ok) {
				await getAllReasons();
			} else {
				console.error('Error removing reason');
			}
		} catch (e) {
			console.error('removeReason error', e);
		}
	}
	function addReason() {
		isModalReason = true;
	}
	function handleClose() {
		isModalReason = false;
	}
	async function handleSaveReason() {
		if (!labelReason.trim()) return;

		try {
			const response = await fetch('/api/reasons', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ reason: labelReason.trim() })
			});

			if (response.ok) {
				await getAllReasons();
				labelReason = '';
				isModalReason = false;
			} else {
				const data = await response.json();
				console.error('Error adding reason:', data.message);
			}
		} catch (e) {
			console.error('handleSaveReason error', e);
		}
	}
	onMount(() => {
		getAllReasons();
		getSettings();
	});
</script>

<section class="h-full w-full rounded-lg border border-gray-200 bg-white p-6">
	<div class="mb-6 flex items-start justify-between">
		<div class="mb-1 flex items-center gap-2">
			<h4 class="text-sm font-semibold text-gray-900">Réglages Système</h4>
		</div>

		<button
			on:click={openSaveSettingsConfirm}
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
				Seuil d'absences injustifiées
			</label>
			<input
				id="alertDelay"
				type="number"
				bind:value={alertDelay}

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

				class="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>

		<div>
			<label for="delayThreshold" class="mb-1.5 block text-sm font-medium text-gray-700">
				Seuil d'absences
			</label>
			<input
				id="delayThreshold"
				type="text"
				bind:value={delayThreshold}
				class="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>
	</div>

	<div>
		<p class="mb-3 text-sm font-medium text-gray-700">Types de motifs</p>
		<div class="flex flex-wrap items-center gap-2">
			{#each authorizedReason as reason (reason)}
				<div
					class="inline-flex items-center gap-2 rounded-md bg-gray-100 px-3 py-1.5 text-sm text-gray-700"
				>
					<span>{reason}</span>
					<button
						class="rounded p-0.5 transition-colors hover:bg-gray-200"
						on:click={() => removeReason(reason)}
						aria-label="Retirer {reason}"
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

{#if confirmBoxSaveSettings}
	<ConfirmBox
		message="Voulez-vous vraiment sauvegarder ces réglages ?"
		cancelLabel="Annuler"
		confirmLabel="Sauvegarder"
		onCancel={cancelConfirmBox}
		onConfirm={saveSettings}
	/>
{/if}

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
