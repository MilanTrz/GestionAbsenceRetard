<script lang="ts">
	import { onMount } from 'svelte';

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

	function badgeClasses(statut: string) {
		if (statut === 'Urgence') return 'bg-red-100 text-red-800';
		if (statut === 'A verifier') return 'bg-yellow-100 text-yellow-800';
		return 'bg-green-100 text-green-800';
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
					pageSize: pagination.pageSize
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

			if (!res.ok) {
				errorMsg = data?.error ?? `Erreur serveur (${res.status})`;
				return;
			}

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

			if (!res.ok) {
				errorMsg = data?.error ?? `Erreur serveur (${res.status})`;
				return;
			}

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

	onMount(() => loadRecentAbsences(1));
</script>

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

	{#if errorMsg}
		<div class="p-4 text-sm text-red-700">{errorMsg}</div>
	{/if}

	<div class="overflow-x-auto">
		<table class="min-w-full divide-y divide-slate-200">
			<thead class="bg-slate-50">
				<tr>
					<th
						class="px-6 py-3 text-left text-xs font-medium tracking-wider text-slate-500 uppercase"
					>
						Étudiant
					</th>
					<th
						class="px-6 py-3 text-left text-xs font-medium tracking-wider text-slate-500 uppercase"
					>
						Date
					</th>
					<th
						class="px-6 py-3 text-left text-xs font-medium tracking-wider text-slate-500 uppercase"
					>
						Module
					</th>
					<th
						class="px-6 py-3 text-left text-xs font-medium tracking-wider text-slate-500 uppercase"
					>
						Justificatif
					</th>
					<th
						class="px-6 py-3 text-left text-xs font-medium tracking-wider text-slate-500 uppercase"
					>
						Statut
					</th>
					<th
						class="px-6 py-3 text-left text-xs font-medium tracking-wider text-slate-500 uppercase"
					>
						Action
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
					{#each recentAbsences as a (a.idAbsence)}
						<tr>
							<td class="px-6 py-4 text-sm font-medium text-slate-900">
								{a.studentName}
								<div class="mt-1 text-xs text-slate-500">idUtilisateur : {a.idUtilisateur}</div>
							</td>

							<td class="px-6 py-4 text-sm text-slate-600">{a.date}</td>
							<td class="px-6 py-4 text-sm text-slate-600">{a.module || '-'}</td>

							<td class="px-6 py-4 text-sm text-slate-600">
								{#if a.justificatifUrl}
									<a
										href={a.justificatifUrl}
										target="_blank"
										rel="noreferrer"
										class="text-blue-600 hover:underline"
									>
										Voir fichier
									</a>
								{:else}
									{a.justificatif || '-'}
								{/if}
							</td>

							<td class="px-6 py-4">
								<span
									class={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClasses(
										a.statut
									)}`}
								>
									{a.statut}
								</span>
							</td>

							<td class="px-6 py-4 text-sm">
								{#if a.idJustificatif}
									<div class="flex gap-3">
										<button
											class="rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50"
											on:click={() => validateJustificatif(a)}
											disabled={rowBusy[a.idAbsence]}
										>
											Valider
										</button>

										<button
											class="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
											on:click={() => refuseJustificatif(a)}
											disabled={rowBusy[a.idAbsence]}
										>
											Refuser
										</button>
									</div>
								{:else}
									<span class="text-xs text-slate-500">Aucun justificatif</span>
								{/if}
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
