<script lang="ts">
	import DropDown from '../dropDown.svelte';
	import { onMount } from 'svelte';
	let groupList: string[] = [];
	let selectedGroup: string = '';
	let file: File | null = null;
	let fileInputEl: HTMLInputElement | null = null;
	let selectedSection: 'users' | 'absences' = 'users';
	let exportFormat: 'pdf' | 'csv' = 'csv';
	let startDate: string = '';
	let endDate: string = '';

	async function onFileChange(e: Event) {
		const target = e.target as HTMLInputElement;
		file = target.files?.[0] ?? null;
		if (selectedSection == 'users') {
			await fetch('/api/import/importUser', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					file
				})
			});
		} else {
			await fetch('/api/import/importAbsent', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					file
				})
			});
		}
	}

	function openFileDialog() {
		fileInputEl?.click();
	}

	async function getAllGroup() {
		try {
			const response = await fetch('/api/groups', {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});
			const data = await response.json();
			groupList = data.groups ?? [];
		} catch (e) {
			console.error('getAllFormations error', e);
			return [];
		}
	}
	onMount(() => {
		getAllGroup();
	});

	function handleExport() {
		const group = selectedGroup || 'all';
		const format = exportFormat || 'csv';
		console.log(`Export ${format.toUpperCase()}: ${startDate} to ${endDate}, group: ${group}`);
	}
</script>

<section class="p-6">
	<h3 class="mb-6 flex items-center gap-2 text-xl font-semibold">
		<span class="text-gray-600">☰</span>
		Import / Export des Données
	</h3>
	<section class="grid grid-cols-2 gap-6">
		<div class="flex w-full flex-col rounded-lg border-2 border-gray-300 p-6">
			<div class="mb-6 flex gap-3">
				<button
					type="button"
					on:click={() => {
						selectedSection = 'users';
						file = null;
					}}
					disabled={selectedSection === 'users'}
					class="flex flex-1 items-center justify-center gap-2 rounded bg-gray-600 px-4 py-3 text-white hover:bg-gray-700 disabled:bg-gray-700"
				>
					<span>👤</span>
					<span class="text-sm">Import de données</span>
				</button>
				<button
					type="button"
					on:click={() => {
						selectedSection = 'absences';
						file = null;
					}}
					disabled={selectedSection === 'absences'}
					class="flex-1 rounded bg-gray-500 px-4 py-3 text-sm text-white hover:bg-gray-600 disabled:bg-gray-600"
				>
					Choisir le formation
				</button>
			</div>

			{#if selectedSection === 'users'}
				<div
					class="mb-6 flex flex-grow flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white p-16 text-center"
				>
					<div class="flex flex-col items-center gap-3">
						<div class="mb-2 text-5xl text-gray-400">☁</div>
						<p class="mb-3 text-sm text-gray-600">Glissez vos fichiers<br />ici ou</p>
						<input
							type="file"
							accept=".csv"
							bind:this={fileInputEl}
							on:change={onFileChange}
							style="display:none"
						/>
						<button
							type="button"
							on:click={openFileDialog}
							class="rounded bg-gray-600 px-8 py-2 text-white hover:bg-gray-700"
						>
							Parcourir
						</button>
					</div>
				</div>
			{:else}
				<div
					class="mb-6 flex flex-grow flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white p-16 text-center"
				>
					<div class="flex flex-col items-center gap-3">
						<div class="mb-2 text-5xl text-gray-400">☁</div>
						<p class="mb-3 text-sm text-gray-600">Glissez vos fichiers<br />ici ou</p>
						<input
							type="file"
							accept=".csv"
							bind:this={fileInputEl}
							on:change={onFileChange}
							style="display:none"
						/>
						<button
							type="button"
							on:click={openFileDialog}
							class="rounded bg-gray-600 px-8 py-2 text-white hover:bg-gray-700"
						>
							Parcourir
						</button>
					</div>
				</div>
			{/if}

			<div class="mt-auto grid grid-cols-1 gap-3">
				<button
					type="button"
					class="flex w-full items-center justify-center gap-2 rounded bg-gray-600 px-4 py-2 text-sm text-white hover:bg-gray-700"
				>
					<span>👥</span>
					<span>Utilisateurs</span>
				</button>
				<button
					type="button"
					class="flex w-full items-center justify-center gap-2 rounded bg-gray-600 px-4 py-2 text-sm text-white hover:bg-gray-700"
				>
					<span>📋</span>
					<span>Absences</span>
				</button>
			</div>
		</div>

		<div class="flex w-full flex-col rounded-lg border-2 border-gray-300 p-6">
			<div class="mb-6">
				<p class="mb-4 flex items-center gap-2 font-medium text-gray-700">
					<span>📤</span>
					<span>Export de données</span>
				</p>
				<p class="mb-2 text-sm text-gray-600">Période d'export</p>
				<div class="mb-4 grid grid-cols-2 gap-3">
					<input
						type="date"
						bind:value={startDate}
						placeholder="jj/mm/aaaa"
						class="rounded border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
					<input
						type="date"
						bind:value={endDate}
						placeholder="jj/mm/aaaa"
						class="rounded border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
				</div>
				<div class="mb-6">
					<input
						type="text"
						placeholder="Choisir la formation"
						class="w-full rounded border border-gray-300 px-3 py-2 text-gray-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
				</div>
			</div>

			<div class="flex flex-grow flex-col space-y-3">
				<button
					type="button"
					class="flex w-full items-center justify-center gap-2 rounded bg-gray-600 px-4 py-3 text-white hover:bg-gray-700"
				>
					<span>📄</span>
					<span>Excel</span>
				</button>
				<button
					type="button"
					class="flex w-full items-center justify-center gap-2 rounded bg-gray-600 px-4 py-3 text-white hover:bg-gray-700"
				>
					<span class="text-red-500">📕</span>
					<span>PDF</span>
				</button>
				<button
					type="button"
					on:click={handleExport}
					class="flex w-full items-center justify-center gap-2 rounded bg-gray-600 px-4 py-3 text-white hover:bg-gray-700"
				>
					<span>⬇</span>
					<span>Exporter tout</span>
				</button>
			</div>
		</div>
	</section>
</section>
