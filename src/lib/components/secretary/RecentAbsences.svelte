<script lang="ts">
	import { onMount } from 'svelte';
	import SearchStudent from './StudentSearchBar.svelte';
	import EditAbsenceModal, { type AbsenceStatus } from './EditAbsenceModal.svelte';

	type RecentAbsence = {
		idAbsence: string;
		idEtudiant: string;
		idUtilisateur: string;
		studentName: string;
		date: string;
		module: string;
		justificatif: string;
		idJustificatif: string | null;
		justificatifUrl: string;
		statut: string;
	};

	type Pagination = {
		page: number;
		pageSize: number;
		totalRows: number;
		totalPages: number;
	};

	let loading = false;
	let errorMsg = '';
	let recentAbsences: RecentAbsence[] = [];
	let rowBusy: Record<string, boolean> = {};
	let pagination: Pagination = { page: 1, pageSize: 10, totalRows: 0, totalPages: 1 };
	let sortColumn: 'student' | 'module' | 'date' | 'type' | 'status' = 'date';
	let sortDirection: 'asc' | 'desc' = 'desc';
	let selectedStudent: string | null = null;

	// ── Modal state ──
	let editModalOpen = false;
	let editingAbsence: {
		idAbsence: string;
		date: string;
		heure?: string;
		motif: string;
		statut: AbsenceStatus;
	} | null = null;

	function openEditModal(a: RecentAbsence) {
		const rawDate = a.date ?? '';
		// date peut être "YYYY-MM-DD HH:mm" ou "YYYY-MM-DD"
		const [datePart, timePart] = rawDate.split(' ');

		editingAbsence = {
			idAbsence: a.idAbsence,
			date: datePart ?? '',
			heure: timePart ?? '',
			motif: a.justificatif ?? '',
			statut: a.statut?.toLowerCase().includes('non') ? 'non_justifiee' : 'justifiee'
		};
		editModalOpen = true;
	}

	async function handleEditSave(e: CustomEvent) {
		const { idAbsence, date, heure, motif, statut } = e.detail;

		rowBusy = { ...rowBusy, [idAbsence]: true };
		errorMsg = '';

		try {
			const debutAbsence = heure ? `${date} ${heure}` : date || null;

			const res = await fetch('/secretary', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					action: 'editAbsence',
					idAbsence,
					debutAbsence,
					motif,
					justifiee: statut === 'justifiee' ? 1 : 0
				})
			});

			const data = await res.json().catch(() => ({}));

			if (!res.ok) {
				errorMsg = data?.error ?? `Erreur serveur (${res.status})`;
				return;
			}

			editModalOpen = false;
			editingAbsence = null;
			await loadRecentAbsences(pagination.page);
		} catch (err: any) {
			errorMsg = String(err);
		} finally {
			rowBusy = { ...rowBusy, [idAbsence]: false };
		}
	}

	function handleEditClose() {
		editModalOpen = false;
		editingAbsence = null;
	}
	async function handleDelete(e: CustomEvent) {
	const { idAbsence } = e.detail;

	rowBusy = { ...rowBusy, [idAbsence]: true };
	errorMsg = '';

	try {
		const res = await fetch('/secretary', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({
				action: 'deleteAbsence',
				idAbsence
			})
		});

		const data = await res.json().catch(() => ({}));

		if (!res.ok) {
			errorMsg = data?.error ?? `Erreur serveur (${res.status})`;
			return;
		}

		editModalOpen = false;
		editingAbsence = null;

		await loadRecentAbsences(pagination.page);
	} catch (err: any) {
		errorMsg = String(err);
	} finally {
		rowBusy = { ...rowBusy, [idAbsence]: false };
	}
}

	// ── Existing logic (inchangé) ──

	function badgeClasses(statut: string) {
		if (!statut) return 'bg-slate-100 text-slate-600';
		if (statut.toLowerCase().includes('non')) return 'bg-red-100 text-red-800';
		if (statut.toLowerCase().includes('justif')) return 'bg-green-100 text-green-800';
		return 'bg-slate-100 text-slate-600';
	}

	function changeSort(col: typeof sortColumn) {
		if (sortColumn === col) {
			sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
		} else {
			sortColumn = col;
			sortDirection = 'asc';
		}
		loadRecentAbsences(1);
	}

	async function loadRecentAbsences(page = pagination.page) {
		loading = true;
		errorMsg = '';
		try {
			const res = await fetch('/secretary', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					action: 'recentAbsences',
					page,
					pageSize: pagination.pageSize,
					sortColumn,
					sortDirection,
					studentId: selectedStudent
				})
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) {
				errorMsg = data?.error ?? `Erreur serveur (${res.status})`;
				recentAbsences = [];
				return;
			}
			recentAbsences = data.recentAbsences ?? [];
			pagination = data.pagination ?? pagination;
		} catch (e: any) {
			errorMsg = String(e);
			recentAbsences = [];
		} finally {
			loading = false;
		}
	}

	async function validateJustificatif(a: RecentAbsence) {
		if (!a.idJustificatif) return;
		rowBusy = { ...rowBusy, [a.idAbsence]: true };
		errorMsg = '';
		try {
			const res = await fetch('/secretary', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					action: 'validateJustificatif',
					idJustificatif: a.idJustificatif,
					idAbsence: a.idAbsence
				})
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) { errorMsg = data?.error ?? `Erreur serveur (${res.status})`; return; }
			await loadRecentAbsences(pagination.page);
		} catch (e: any) {
			errorMsg = String(e);
		} finally {
			rowBusy = { ...rowBusy, [a.idAbsence]: false };
		}
	}

	async function refuseJustificatif(a: RecentAbsence) {
		if (!a.idJustificatif) return;
		rowBusy = { ...rowBusy, [a.idAbsence]: true };
		errorMsg = '';
		try {
			const res = await fetch('/secretary', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					action: 'refuseJustificatif',
					idJustificatif: a.idJustificatif
				})
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) { errorMsg = data?.error ?? `Erreur serveur (${res.status})`; return; }
			await loadRecentAbsences(pagination.page);
		} catch (e: any) {
			errorMsg = String(e);
		} finally {
			rowBusy = { ...rowBusy, [a.idAbsence]: false };
		}
	}

	function goPrev() {
		if (pagination.page <= 1) return;
		loadRecentAbsences(pagination.page - 1);
	}

	function goNext() {
		if (pagination.page >= pagination.totalPages) return;
		loadRecentAbsences(pagination.page + 1);
	}

	function handleSelect(event: any) {
		selectedStudent = event.detail?.idEtudiant ?? null;
		loadRecentAbsences(1);
	}

	onMount(() => loadRecentAbsences(1));
</script>

<!-- ── Modal ── -->
<EditAbsenceModal
	open={editModalOpen}
	absence={editingAbsence}
	on:save={handleEditSave}
	on:delete={handleDelete}
	on:close={handleEditClose}
/>

<section class="rounded-2xl border border-slate-200 bg-white shadow-sm">
	<div class="flex items-center justify-between border-b border-slate-200 p-6">
		<h3 class="text-lg font-semibold text-slate-900">Absences récentes à traiter</h3>
		<button
			type="button"
			class="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
			on:click={() => loadRecentAbsences(1)}
			disabled={loading}
		>
			{#if loading}Chargement…{:else}Rafraîchir{/if}
		</button>
	</div>

	<SearchStudent endpoint="/secretary" compact={true} on:selectStudent={handleSelect} />

	{#if errorMsg}
		<div class="p-4 text-sm text-red-700">{errorMsg}</div>
	{/if}

	<div class="overflow-x-auto">
		<table class="min-w-full divide-y divide-slate-200">
			<thead class="bg-slate-50">
				<tr>
					<th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 cursor-pointer select-none" on:click={() => changeSort('student')}>
						Étudiant {#if sortColumn === 'student'}<span class="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>{/if}
					</th>
					<th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 cursor-pointer select-none" on:click={() => changeSort('date')}>
						Date {#if sortColumn === 'date'}<span class="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>{/if}
					</th>
					<th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 cursor-pointer select-none" on:click={() => changeSort('module')}>
						Module {#if sortColumn === 'module'}<span class="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>{/if}
					</th>
					<th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
						Justificatif
					</th>
					<th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 cursor-pointer select-none" on:click={() => changeSort('status')}>
						Statut {#if sortColumn === 'status'}<span class="ml-1">{sortDirection === 'asc' ? '↑' : '↓'}</span>{/if}
					</th>
					<th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
						Actions
					</th>
				</tr>
			</thead>

			<tbody class="divide-y divide-slate-200 bg-white">
				{#if loading && recentAbsences.length === 0}
					<tr>
						<td colspan="6" class="px-6 py-4 text-sm text-slate-500">Chargement…</td>
					</tr>
				{:else if !loading && recentAbsences.length === 0}
					<tr>
						<td colspan="6" class="px-6 py-4 text-sm text-slate-500">Aucune absence.</td>
					</tr>
				{:else}
					{#each recentAbsences.filter(a => !selectedStudent || a.idEtudiant === selectedStudent) as a, i (a.idAbsence + '-' + i)}
						<tr class="hover:bg-slate-50 transition-colors">
							<td class="px-6 py-4 text-sm font-medium text-slate-900">
								{a.studentName}
								<div class="mt-1 text-xs text-slate-500">{a.idUtilisateur}</div>
							</td>

							<td class="px-6 py-4 text-sm text-slate-600">{a.date}</td>
							<td class="px-6 py-4 text-sm text-slate-600">{a.module || '-'}</td>

							<td class="px-6 py-4 text-sm text-slate-600">
								{#if a.justificatifUrl}
									<a href={a.justificatifUrl} target="_blank" rel="noreferrer" class="text-blue-600 hover:underline">
										Voir fichier
									</a>
								{:else}
									{a.justificatif || '-'}
								{/if}
							</td>

							<td class="px-6 py-4">
								<span class={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClasses(a.statut)}`}>
									{a.statut}
								</span>
							</td>

							<td class="px-6 py-4 text-sm">
								<div class="flex flex-wrap items-center gap-2">
									<!-- Bouton Modifier -->
									<button
										type="button"
										class="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 hover:border-indigo-300 transition-colors disabled:opacity-50"
										on:click={() => openEditModal(a)}
										disabled={rowBusy[a.idAbsence]}
									>
										<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
											<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
											<path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
										</svg>
										Modifier
									</button>

									<!-- Valider / Refuser justificatif -->
									{#if a.idJustificatif}
										<button
											class="rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
											on:click={() => validateJustificatif(a)}
											disabled={rowBusy[a.idAbsence]}
										>
											Valider
										</button>
										<button
											class="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
											on:click={() => refuseJustificatif(a)}
											disabled={rowBusy[a.idAbsence]}
										>
											Refuser
										</button>
									{:else}
										<span class="text-xs text-slate-400">Aucun justificatif</span>
									{/if}
								</div>
							</td>
						</tr>
					{/each}
				{/if}
			</tbody>
		</table>
	</div>

	<div class="flex items-center justify-between border-t border-slate-200 p-4">
		<div class="text-sm text-slate-600">
			Page {pagination.page} / {pagination.totalPages} — {pagination.totalRows} élément(s)
		</div>
		<div class="flex items-center gap-2">
			<button
				type="button"
				class="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-50"
				on:click={goPrev}
				disabled={loading || pagination.page <= 1}
			>
				Précédent
			</button>
			<button
				type="button"
				class="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm hover:bg-slate-50 disabled:opacity-50"
				on:click={goNext}
				disabled={loading || pagination.page >= pagination.totalPages}
			>
				Suivant
			</button>
		</div>
	</div>
</section>