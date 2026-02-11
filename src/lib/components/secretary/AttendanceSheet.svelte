<script lang="ts">
	import { onMount } from 'svelte';

	type Classe = { id: string; label: string };

	let loadingClasses = false;
	let errorClasses = '';
	let classes: Classe[] = [];
	let selectedClassId = '';

	let downloading = false;
	let errorDownload = '';

	async function loadClasses() {
		loadingClasses = true;
		errorClasses = '';

		try {
			const res = await fetch('/secretary', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ action: 'classesList' })
			});

			const data = await res.json().catch(() => ({}));

			if (!res.ok) {
				errorClasses = data?.error ? String(data.error) : `Erreur serveur (${res.status})`;
				classes = [];
				selectedClassId = '';
				return;
			}

			classes = (data.classes ?? []) as Classe[];

			// ✅ auto-select la 1ère classe
			if (classes.length > 0) {
				if (!selectedClassId || !classes.some((c) => c.id === selectedClassId)) {
					selectedClassId = classes[0].id;
				}
			} else {
				selectedClassId = '';
			}
		} catch (e: any) {
			errorClasses = String(e);
			classes = [];
			selectedClassId = '';
		} finally {
			loadingClasses = false;
		}
	}

	async function downloadPdf() {
		errorDownload = '';

		if (!selectedClassId || selectedClassId.trim().length === 0) {
			errorDownload = 'Selectionne une classe.';
			return;
		}

		downloading = true;

		try {
			const res = await fetch('/secretary', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ action: 'attendanceSheetPdf', classId: selectedClassId })
			});

			// ✅ si erreur: afficher le message serveur
			if (!res.ok) {
				const data = await res.json().catch(() => ({}));
				errorDownload = data?.error ? String(data.error) : `Erreur serveur (${res.status})`;
				return;
			}

			const blob = await res.blob();

			// récup filename du header
			const cd = res.headers.get('content-disposition') || '';
			const match = /filename="([^"]+)"/i.exec(cd);
			const filename = match?.[1] ?? 'feuille_appel.pdf';

			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = filename;
			document.body.appendChild(a);
			a.click();
			a.remove();
			URL.revokeObjectURL(url);
		} catch (e: any) {
			errorDownload = String(e);
		} finally {
			downloading = false;
		}
	}

	onMount(loadClasses);
</script>

<section class="rounded-2xl border border-slate-200 bg-white shadow-sm">
	<div class="flex items-center justify-between border-b border-slate-200 p-6">
		<h3 class="text-lg font-semibold text-slate-900">Feuille d'appel (PDF)</h3>

		<div class="flex items-center gap-3">
			<button
				type="button"
				class="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
				on:click={loadClasses}
				disabled={loadingClasses}
			>
				{#if loadingClasses}Chargement...{:else}Rafraichir{/if}
			</button>

			<button
				type="button"
				class="rounded-md bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800 disabled:opacity-50"
				on:click={downloadPdf}
				disabled={downloading || loadingClasses || classes.length === 0 || !selectedClassId}
			>
				{#if downloading}Generation...{:else}Telecharger PDF{/if}
			</button>
		</div>
	</div>

	<div class="p-6 space-y-3">
		{#if errorClasses}
			<div class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
				{errorClasses}
			</div>
		{/if}

		{#if errorDownload}
			<div class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
				{errorDownload}
			</div>
		{/if}

		<div>
			<label class="mb-1 block text-xs font-medium text-slate-600">Classe</label>

			<select
				class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none disabled:opacity-50"
				bind:value={selectedClassId}
				disabled={loadingClasses || classes.length === 0}
			>
				{#if classes.length === 0}
					<option value="">Aucune classe</option>
				{:else}
					{#each classes as c (c.id)}
						<option value={c.id}>{c.label}</option>
					{/each}
				{/if}
			</select>
		</div>
	</div>
</section>
