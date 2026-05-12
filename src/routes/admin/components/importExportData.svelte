<script lang="ts">
	import { onMount } from 'svelte';
	let groupList: string[] = [];
	let formationList: { id: number; name: string }[] = [];
	let selectedFormation: string = '';
	let file: File | null = null;
	let fileInputEl: HTMLInputElement | null = null;
	let selectedSection: 'users' | 'absences' | 'retards' = 'users';
	let startDate: string = '';
	let endDate: string = '';

	function fileToBase64(file: File): Promise<string> {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onload = () => resolve(reader.result as string);
			reader.onerror = reject;
			reader.readAsDataURL(file);
		});
	}

	async function onFileChange(e: Event) {
		const target = e.target as HTMLInputElement;
		file = target.files?.[0] ?? null;
		if (!file) return;

		const base64File = await fileToBase64(file);

		if (selectedSection == 'users') {
			await fetch('/api/import/importUser', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					file: base64File
				})
			});
		} else if (selectedSection == 'absences') {
			await fetch('/api/import/importAbsent', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					file: base64File
				})
			});
		} else if (selectedSection == 'retards') {
			await fetch('/api/import/importRetard', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					file: base64File
				})
			});
		}
	}

	function openFileDialog() {
		fileInputEl?.click();
	}

	async function downloadTemplate() {
		const response = await fetch(`/api/export/template?type=${selectedSection}`);
		if (response.ok) {
			const blob = await response.blob();
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = `template_${selectedSection}.csv`;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			window.URL.revokeObjectURL(url);
		}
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
	async function getAllFormations() {
		try {
			const response = await fetch('/api/formations/incidents', {
				method: 'GET',
				headers: { 'Content-Type': 'application/json' }
			});
			const data = await response.json();
			formationList = (data.formations ?? []).map((f: { name: string }, i: number) => ({
				id: i,
				name: f.name
			}));
		} catch (e) {
			console.error('getAllFormations error', e);
		}
	}

	onMount(() => {
		getAllGroup();
		getAllFormations();
	});

	async function handleExport() {
		const response = await fetch('/api/export/exportUser', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				formation: selectedFormation,
				startDate,
				endDate
			})
		});
		if (response.ok) {
			const blob = await response.blob();
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = `rapport_etudiants_${startDate}_${endDate}.csv`;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			window.URL.revokeObjectURL(url);
		}
	}

	async function handleExportGlobal() {
		const response = await fetch('/api/export/exportGlobal', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				startDate,
				endDate
			})
		});
		if (response.ok) {
			const blob = await response.blob();
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = `rapport_global_${startDate}_${endDate}.csv`;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			window.URL.revokeObjectURL(url);
		}
	}

	async function handleExportFormation() {
		const response = await fetch('/api/export/exportFormation', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				formation: selectedFormation,
				startDate,
				endDate
			})
		});
		if (response.ok) {
			const blob = await response.blob();
			const url = window.URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = `rapport_formation_${selectedFormation || 'toutes'}_${startDate}_${endDate}.csv`;
			document.body.appendChild(a);
			a.click();
			document.body.removeChild(a);
			window.URL.revokeObjectURL(url);
		}
	}
</script>

<section class="p-4 sm:p-6">
	<h3 class="mb-6 flex items-center gap-2 text-xl font-semibold">Import / Export des Données</h3>
	<section class="grid grid-cols-1 gap-6 lg:grid-cols-2">
		<div class="flex w-full flex-col rounded-lg border-2 border-gray-300 p-4 sm:p-6">
			<div class="mb-6 flex flex-col gap-2 sm:flex-row sm:gap-3">
				<button
					type="button"
					on:click={() => {
						selectedSection = 'users';
						file = null;
					}}
					class="flex flex-1 items-center justify-center gap-2 rounded px-4 py-3 text-sm text-white transition-colors {selectedSection ===
					'users'
						? 'bg-blue-600 ring-2 ring-blue-400'
						: 'bg-gray-500 hover:bg-gray-600'}"
				>
					<span>Import utilisateurs</span>
				</button>
				<button
					type="button"
					on:click={() => {
						selectedSection = 'absences';
						file = null;
					}}
					class="flex-1 rounded px-4 py-3 text-sm text-white transition-colors {selectedSection ===
					'absences'
						? 'bg-blue-600 ring-2 ring-blue-400'
						: 'bg-gray-500 hover:bg-gray-600'}"
				>
					Import absences
				</button>
				<button
					type="button"
					on:click={() => {
						selectedSection = 'retards';
						file = null;
					}}
					class="flex-1 rounded px-4 py-3 text-sm text-white transition-colors {selectedSection ===
					'retards'
						? 'bg-blue-600 ring-2 ring-blue-400'
						: 'bg-gray-500 hover:bg-gray-600'}"
				>
					Import retards
				</button>
			</div>

			{#if selectedSection === 'users'}
				<div
					class="mb-6 flex grow flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white p-8 text-center sm:p-16"
				>
					<div class="flex flex-col items-center gap-3">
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
							class="rounded bg-gray-600 px-6 py-2 text-sm text-white hover:bg-gray-700"
						>
							Parcourir
						</button>
						<button
							type="button"
							on:click={downloadTemplate}
							class="rounded bg-blue-600 px-6 py-2 text-sm text-white hover:bg-blue-700"
						>
							Télécharger modèle CSV
						</button>
					</div>
				</div>
			{:else}
				<div
					class="mb-6 flex grow flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white p-8 text-center sm:p-16"
				>
					<div class="flex flex-col items-center gap-3">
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
							class="rounded bg-gray-600 px-6 py-2 text-sm text-white hover:bg-gray-700"
						>
							Parcourir
						</button>
						<button
							type="button"
							on:click={downloadTemplate}
							class="rounded bg-blue-600 px-6 py-2 text-sm text-white hover:bg-blue-700"
						>
							Télécharger modèle CSV
						</button>
					</div>
				</div>
			{/if}
		</div>

		<div class="flex w-full flex-col rounded-lg border-2 border-gray-300 p-4 sm:p-6">
			<div class="mb-6">
				<p class="mb-4 flex items-center gap-2 font-medium text-gray-700">
					<span>Export de données</span>
				</p>
				<p class="mb-2 text-sm text-gray-600">Période d'export</p>
				<div class="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
					<input
						type="date"
						bind:value={startDate}
						placeholder="jj/mm/aaaa"
						class="rounded border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
					<input
						type="date"
						bind:value={endDate}
						placeholder="jj/mm/aaaa"
						class="rounded border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
					/>
				</div>
				<div class="mb-6">
					<select
						bind:value={selectedFormation}
						class="w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
					>
						<option value="">Toutes les formations</option>
						{#each formationList as f (f.id)}
							<option value={f.name}>{f.name}</option>
						{/each}
					</select>
				</div>
			</div>

			<div class="flex grow flex-col gap-3 space-y-0">
				<button
					type="button"
					on:click={handleExportGlobal}
					class="flex w-full items-center justify-center gap-2 rounded bg-gray-600 px-4 py-3 text-sm text-white hover:bg-gray-700"
				>
					<span>Rapport Global</span>
				</button>
				<button
					type="button"
					on:click={handleExportFormation}
					class="flex w-full items-center justify-center gap-2 rounded bg-gray-600 px-4 py-3 text-sm text-white hover:bg-gray-700"
				>
					<span>Rapport par Formation</span>
				</button>
				<button
					type="button"
					on:click={handleExport}
					class="flex w-full items-center justify-center gap-2 rounded bg-gray-600 px-4 py-3 text-sm text-white hover:bg-gray-700"
				>
					<span>Rapport Étudiants</span>
				</button>
			</div>
		</div>
	</section>
</section>
