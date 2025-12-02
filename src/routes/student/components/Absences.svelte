<script lang="ts">
	import Card from '$lib/components/Card.svelte';
	import Table from '$lib/components/Table.svelte';
	import type { TableColumn } from '$lib/types/table';
	import type { AbsenceRecord, StatusFilterValue, TypeFilterValue } from '$lib/types/absences';

	// compute stats from current data: total absences, unjustified, justified, attendance rate
	const attendanceRate = '87%';

	$: totalAbsencesCount = absenceRows.filter((r) => r.type === 'Absence').length;
	$: unjustifiedCount = absenceRows.filter((r) => r.status === 'Injustifiée').length;
	$: justifiedCount = absenceRows.filter((r) => r.status === 'Justifiée').length;

	$: absenceStats = [
		{ label: 'Absences', value: String(totalAbsencesCount), iconClass: 'fa-solid fa-user-xmark', iconBg: 'bg-rose-50 text-rose-600', iconRing: 'ring-rose-100' },
		{ label: 'Injustifiées', value: String(unjustifiedCount), iconClass: 'fa-solid fa-circle-exclamation', iconBg: 'bg-rose-50 text-rose-600', iconRing: 'ring-rose-100' },
		{ label: 'Justifiées', value: String(justifiedCount), iconClass: 'fa-solid fa-file-circle-check', iconBg: 'bg-emerald-50 text-emerald-600', iconRing: 'ring-emerald-100' },
		{ label: 'Taux de présence', value: attendanceRate, iconClass: 'fa-solid fa-user-check', iconBg: 'bg-emerald-50 text-emerald-600', iconRing: 'ring-emerald-100' }
	];

	const typeFilters: { label: string; value: TypeFilterValue }[] = [
		{ label: 'Tous', value: 'all' },
		{ label: 'Absences', value: 'Absence' },
		{ label: 'Retards', value: 'Retard' }
	];

	const statusOptions: { label: string; value: StatusFilterValue }[] = [
		{ label: 'Tous les statuts', value: 'all' },
		{ label: 'En attente', value: 'En attente' },
		{ label: 'Justifiée', value: 'Justifiée' },
		{ label: 'Injustifiée', value: 'Injustifiée' }
	];

	const periodOptions = [
		{ label: '7 derniers jours', value: '7' },
		{ label: '30 derniers jours', value: '30' },
		{ label: '90 derniers jours', value: '90' },
		{ label: 'Toute la période', value: 'all' }
	];

	const absenceRows: AbsenceRecord[] = [
		{
			id: 'grp-20251127',
			type: 'Absence',
			periodStart: '2025-11-27T08:00:00',
			periodEnd: '2025-11-28T16:00:00',
			durationSummary: '2 jours · 6h',
			status: 'En attente',
			needsJustification: true,
			justificationStatus: 'A fournir'
		},
		{
			id: 'grp-20251125',
			type: 'Absence',
			periodStart: '2025-11-25T10:15:00',
			periodEnd: '2025-11-25T16:00:00',
			durationSummary: '1 jour · 4h45',
			status: 'Justifiée',
			needsJustification: true,
			justificationStatus: 'Reçue'
		},
		{
			id: 'grp-20251121',
			type: 'Absence',
			periodStart: '2025-11-21T14:00:00',
			periodEnd: '2025-11-21T17:00:00',
			durationSummary: '1 jour · 3h',
			status: 'Justifiée',
			needsJustification: true,
			justificationStatus: 'Reçue'
		},
		{
			id: 'ret-20251118',
			type: 'Retard',
			periodStart: '2025-11-18T09:00:00',
			periodEnd: '2025-11-18T09:45:00',
			durationSummary: '45 min',
			status: 'Injustifiée',
			needsJustification: true,
			justificationStatus: 'Invalide'
		},
		{
			id: 'grp-20251115',
			type: 'Absence',
			periodStart: '2025-11-15T13:00:00',
			periodEnd: '2025-11-15T18:00:00',
			durationSummary: '1 jour · 5h',
			status: 'En attente',
			needsJustification: true,
			justificationStatus: 'A fournir'
		},
		{
			id: 'grp-20251112',
			type: 'Absence',
			periodStart: '2025-11-12T16:00:00',
			periodEnd: '2025-11-12T18:00:00',
			durationSummary: '1 jour · 2h',
			status: 'Justifiée',
			needsJustification: true,
			justificationStatus: 'Reçue'
		}
	];

	const absenceColumns = [
		{ key: 'select', label: '', headerClass: 'w-12' },
		{ key: 'period', label: 'Période' },
		{ key: 'type', label: 'Type', align: 'center' },
		{ key: 'duration', label: 'Durée', align: 'center' },
		{ key: 'status', label: 'Statut' },
		{ key: 'justification', label: 'Justificatif' },
		{ key: 'actions', label: '', align: 'right', headerClass: 'w-12' }
	] satisfies TableColumn<AbsenceRecord>[];

	const statusPills: Record<AbsenceRecord['status'], string> = {
		'En attente': 'bg-amber-50 text-amber-700',
		Justifiée: 'bg-emerald-50 text-emerald-600',
		Injustifiée: 'bg-rose-50 text-rose-600'
	};

	const typePills: Record<AbsenceRecord['type'], string> = {
		Absence: 'bg-rose-50 text-rose-600',
		Retard: 'bg-sky-50 text-sky-700'
	};

	const justificationPills: Record<NonNullable<AbsenceRecord['justificationStatus']>, string> = {
		'A fournir': 'bg-rose-50 text-rose-600',
		'Reçue': 'bg-emerald-50 text-emerald-600',
		'Invalide': 'bg-rose-100 text-rose-700'
	};

	const MS_IN_DAY = 86_400_000;

	let selectedStatus: StatusFilterValue = 'all';
	let selectedPeriod = '30';
	let activeTypeFilter: TypeFilterValue = 'all';
	const pageSize = 5;
	let currentPage = 1;
	let totalPages = 1;
	let pageStart = 0;
	let showingStart = 0;
	let showingEnd = 0;
	let paginatedRows: AbsenceRecord[] = absenceRows.slice(0, pageSize);
	let selectedRowIds = new Set<string>();
	let selectAllCheckbox: HTMLInputElement | null = null;
	let isStatusMenuOpen = false;
	let isPeriodMenuOpen = false;

	const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
		weekday: 'short',
		day: '2-digit',
		month: 'short',
		hour: '2-digit',
		minute: '2-digit',
		hour12: false
	});

	const formatDateTime = (value: string) => dateFormatter.format(new Date(value));

	const matchesPeriod = (record: AbsenceRecord, period: string) => {
		if (period === 'all') return true;
		const days = Number(period);
		if (Number.isNaN(days)) return true;
		const cutoff = Date.now() - days * MS_IN_DAY;
		const recordEnd = new Date(record.periodEnd).getTime();
		return recordEnd >= cutoff;
	};

	const resetFilters = () => {
		selectedStatus = 'all';
		selectedPeriod = '30';
		activeTypeFilter = 'all';
		currentPage = 1;
		selectedRowIds = new Set();
		isStatusMenuOpen = false;
		isPeriodMenuOpen = false;
	};

	const setStatusFilter = (value: StatusFilterValue) => {
		selectedStatus = value;
		currentPage = 1;
		isStatusMenuOpen = false;
	};

	const setPeriodFilter = (value: string) => {
		selectedPeriod = value;
		currentPage = 1;
		isPeriodMenuOpen = false;
	};

	const getStatusLabel = (value: StatusFilterValue) =>
		statusOptions.find((option) => option.value === value)?.label ?? 'Statut';

	const getPeriodLabel = (value: string) =>
		periodOptions.find((option) => option.value === value)?.label ?? 'Période';

	const toggleRowSelection = (id: string) => {
		const next = new Set(selectedRowIds);
		if (next.has(id)) {
			next.delete(id);
		} else {
			next.add(id);
		}
		selectedRowIds = next;
	};

	const toggleVisibleSelection = () => {
		if (paginatedRows.length === 0) return;
		const next = new Set(selectedRowIds);
		const visibleIds = paginatedRows.map((row) => row.id);
		const allSelected = visibleIds.every((id) => next.has(id));
		if (allSelected) {
			visibleIds.forEach((id) => next.delete(id));
		} else {
			visibleIds.forEach((id) => next.add(id));
		}
		selectedRowIds = next;
	};

	const goToPrevious = () => {
		if (currentPage > 1) currentPage -= 1;
	};

	const goToNext = () => {
		if (currentPage < totalPages) currentPage += 1;
	};

	$: filteredAbsences = absenceRows.filter((record) => {
		const matchStatus = selectedStatus === 'all' || record.status === selectedStatus;
		const matchType = activeTypeFilter === 'all' || record.type === activeTypeFilter;
		return matchStatus && matchType && matchesPeriod(record, selectedPeriod);
	});

	$: totalPages = Math.max(1, Math.ceil(filteredAbsences.length / pageSize));
	$: if (currentPage > totalPages) {
		currentPage = totalPages;
	}
	$: pageStart = (currentPage - 1) * pageSize;
	$: paginatedRows = filteredAbsences.slice(pageStart, pageStart + pageSize);
	$: showingStart = filteredAbsences.length === 0 ? 0 : pageStart + 1;
	$: showingEnd = Math.min(pageStart + pageSize, filteredAbsences.length);
	$: visibleSelectedCount = paginatedRows.filter((row) => selectedRowIds.has(row.id)).length;
	$: allVisibleSelected = paginatedRows.length > 0 && visibleSelectedCount === paginatedRows.length;
	$: partiallySelected = visibleSelectedCount > 0 && !allVisibleSelected;
	$: if (selectAllCheckbox) {
		selectAllCheckbox.indeterminate = partiallySelected;
		selectAllCheckbox.checked = allVisibleSelected;
	}
</script>

<svelte:window
	on:click={() => {
		isStatusMenuOpen = false;
		isPeriodMenuOpen = false;
	}}
/>

<section class="space-y-8">
	<header class="space-y-3">
		<div>
			<p class="text-sm font-semibold uppercase tracking-wide text-slate-500">Suivi des absences</p>
			<h1 class="text-3xl font-semibold text-slate-900">Absences & retards</h1>
			<p class="text-base text-slate-500">
				Visualisez vos absences récentes, justifications et actions à entreprendre.
			</p>
		</div>
	</header>

	<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
		{#each absenceStats as stat}
			<Card
				label={stat.label}
				value={stat.value}
				comparison={stat.comparison}
				iconClass={stat.iconClass}
				iconBg={stat.iconBg}
				iconRing={stat.iconRing}
			/>
		{/each}
	</div>

	<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
		<div class="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
			<div class="flex flex-wrap gap-2">
				{#each typeFilters as filter}
					<button
						type="button"
						class={`rounded-full px-4 py-2 text-sm font-medium transition ${
							activeTypeFilter === filter.value
								? 'bg-slate-900 text-white shadow'
								: 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
						}`}
						on:click={() => {
							activeTypeFilter = filter.value;
							currentPage = 1;
						}}
					>
						{filter.label}
					</button>
				{/each}
			</div>
			<div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
				<div class="relative">
					<button
						type="button"
						class="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:border-slate-300"
						on:click|stopPropagation={() => {
							isStatusMenuOpen = !isStatusMenuOpen;
							isPeriodMenuOpen = false;
						}}
					>
						{getStatusLabel(selectedStatus)}
						<svg
							class={`h-4 w-4 text-slate-500 transition-transform ${isStatusMenuOpen ? 'rotate-180' : ''}`}
							viewBox="0 0 20 20"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
						>
							<path d="m6 8 4 4 4-4" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</button>
					{#if isStatusMenuOpen}
						<div class="absolute right-0 z-10 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1 text-sm shadow-lg">
							{#each statusOptions as option}
								<button
									type="button"
									class={`flex w-full items-center justify-between rounded-lg px-4 py-2 text-left font-medium ${
										option.value === selectedStatus
											? 'bg-slate-100 text-slate-900'
											: 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
									}`}
									on:click|stopPropagation={() => setStatusFilter(option.value)}
								>
									{option.label}
									{#if option.value === selectedStatus}
										<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" class="h-4 w-4 text-slate-900">
											<path d="m6 10 2 2 6-6" stroke-linecap="round" stroke-linejoin="round" />
										</svg>
									{/if}
								</button>
							{/each}
						</div>
					{/if}
				</div>
				<div class="relative">
					<button
						type="button"
						class="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:border-slate-300"
						on:click|stopPropagation={() => {
							isPeriodMenuOpen = !isPeriodMenuOpen;
							isStatusMenuOpen = false;
						}}
					>
						{getPeriodLabel(selectedPeriod)}
						<svg
							class={`h-4 w-4 text-slate-500 transition-transform ${isPeriodMenuOpen ? 'rotate-180' : ''}`}
							viewBox="0 0 20 20"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
						>
							<path d="m6 8 4 4 4-4" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</button>
					{#if isPeriodMenuOpen}
						<div class="absolute right-0 z-10 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1 text-sm shadow-lg">
							{#each periodOptions as option}
								<button
									type="button"
									class={`flex w-full items-center justify-between rounded-lg px-4 py-2 text-left font-medium ${
										option.value === selectedPeriod
											? 'bg-slate-100 text-slate-900'
											: 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
									}`}
									on:click|stopPropagation={() => setPeriodFilter(option.value)}
								>
									{option.label}
									{#if option.value === selectedPeriod}
										<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" class="h-4 w-4 text-slate-900">
											<path d="m6 10 2 2 6-6" stroke-linecap="round" stroke-linejoin="round" />
										</svg>
									{/if}
								</button>
							{/each}
						</div>
					{/if}
				</div>
				<button
					type="button"
					class="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800"
				>
					<i class="fa-solid fa-file-circle-plus"></i>
					Justifier une absence
				</button>
			</div>
		</div>
		<div class="px-2 pb-2 pt-4 sm:px-4">
			<Table
				columns={absenceColumns}
				rows={paginatedRows}
				caption="Liste des absences et retards"
				emptyMessage="Aucune absence à afficher"
				tableWrapperClass="rounded-2xl"
			>
				<svelte:fragment slot="header" let:column>
					{#if column.key === 'select'}
						<input
							type="checkbox"
							class="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
							on:change={toggleVisibleSelection}
							bind:this={selectAllCheckbox}
						/>
					{:else}
						{column.label}
					{/if}
				</svelte:fragment>
				<svelte:fragment slot="cell" let:row let:column let:value>
					{@const record = row as AbsenceRecord}
					{#if column.key === 'select'}
						<input
							type="checkbox"
							class="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500"
							checked={selectedRowIds.has(record.id)}
							on:change={() => toggleRowSelection(record.id)}
						/>
					{:else if column.key === 'period'}
						<div class="space-y-1 text-sm font-semibold text-slate-900">
							<p>
								<span class="text-slate-500">Du</span>
								<span class="ml-2">{formatDateTime(record.periodStart)}</span>
							</p>
							<p>
								<span class="text-slate-500">au</span>
								<span class="ml-2">{formatDateTime(record.periodEnd)}</span>
							</p>
						</div>
					{:else if column.key === 'type'}
						<span class={`rounded-full px-3 py-1 text-xs font-semibold ${typePills[record.type]}`}>
							{record.type}
						</span>
					{:else if column.key === 'duration'}
						<p class="font-semibold text-slate-900">{record.durationSummary}</p>
					{:else if column.key === 'status'}
						<span class={`rounded-full px-3 py-1 text-xs font-semibold ${statusPills[record.status]}`}>
							{record.status}
						</span>
					{:else if column.key === 'justification'}
						{#if !record.needsJustification}
							<span class="text-xs font-semibold text-slate-400">Non requis</span>
						{:else if record.justificationStatus}
							<span class={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
								justificationPills[record.justificationStatus] ?? 'bg-slate-50 text-slate-600'
							}`}>
								{record.justificationStatus}
							</span>
						{:else}
							<span class="text-xs font-semibold text-slate-400">En attente</span>
						{/if}
					{:else if column.key === 'actions'}
						<div class="flex justify-end">
							<button
								type="button"
								class="rounded-full border border-slate-200 p-2 text-slate-500 hover:border-slate-300 hover:text-slate-700"
								aria-label="Afficher les actions"
							>
								<i class="fa-solid fa-ellipsis-vertical"></i>
							</button>
						</div>
					{:else}
						<span>{value ?? '—'}</span>
					{/if}
				</svelte:fragment>
				<svelte:fragment slot="empty">
					<div class="space-y-2 text-center">
						<p class="text-sm font-semibold text-slate-900">Aucun résultat</p>
						<p class="text-sm text-slate-500">Aucune absence ne correspond aux filtres sélectionnés.</p>
						<button
							type="button"
							class="text-sm font-semibold text-slate-900"
							on:click={resetFilters}
						>
							Réinitialiser les filtres
						</button>
					</div>
				</svelte:fragment>
				<svelte:fragment slot="footer">
					<div class="flex flex-col gap-4 text-sm text-slate-600 md:flex-row md:items-center md:justify-between">
						<p>
							{#if filteredAbsences.length === 0}
								Aucun enregistrement à afficher.
							{:else}
								Affichage de {showingStart} à {showingEnd} sur {filteredAbsences.length} entrée{filteredAbsences.length > 1 ? 's' : ''}.
							{/if}
						</p>
						<div class="flex items-center gap-3">
							<button
								type="button"
								class="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
								disabled={currentPage === 1}
								on:click={goToPrevious}
							>
								<i class="fa-solid fa-arrow-left"></i>
								Précédent
							</button>
							<span class="text-sm font-medium text-slate-500">Page {currentPage} / {totalPages}</span>
							<button
								type="button"
								class="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
								disabled={currentPage === totalPages || filteredAbsences.length === 0}
								on:click={goToNext}
							>
								Suivant
								<i class="fa-solid fa-arrow-right"></i>
							</button>
						</div>
					</div>
				</svelte:fragment>
			</Table>
		</div>
	</div>
</section>
