<script lang="ts">
	import { onMount } from 'svelte';
	import Card from '$lib/components/Card.svelte';
	import Table from '$lib/components/Table.svelte';
	import SelectButton from '$lib/components/SelectButton.svelte';
	import type { TableColumn, TableRow } from '$lib/types/table';
	import type { AbsenceRecord, StatusFilterValue, TypeFilterValue } from '$lib/types/absences';

	// Helper to validate dates
	const isValidDate = (dateStr: unknown): dateStr is string => {
		if (typeof dateStr !== 'string' || !dateStr.trim()) return false;
		const date = new Date(dateStr);
		return !isNaN(date.getTime());
	};

	let absenceRows: AbsenceRecord[] = [];
	let isLoading = true;
	let error: string | null = null;
	const studentId = session?.userId || 1;
	let attendanceRate = '0%';
	let attendanceStats = {
		attendanceRate: 0,
		totalSessions: 0,
		totalAbsences: 0,
		presentSessions: 0
	};

	const typeFilters: { label: string; value: TypeFilterValue }[] = [
		{ label: 'Tous', value: 'all' },
		{ label: 'Absences', value: 'Absence' },
		{ label: 'Retards', value: 'Retard' }
	];

	const statusOptions: { id: string; label: string }[] = [
		{ id: 'all', label: 'Tous les statuts' },
		{ id: 'En attente', label: 'En attente' },
		{ id: 'Justifiée', label: 'Justifiée' },
		{ id: 'Injustifiée', label: 'Injustifiée' }
	];

	const periodOptions: { id: string; label: string }[] = [
		{ id: '7', label: '7 derniers jours' },
		{ id: '30', label: '30 derniers jours' },
		{ id: '90', label: '90 derniers jours' },
		{ id: 'all', label: 'Toute la période' }
	];

	const fetchAttendanceRate = async () => {
		try {
			const response = await fetch(`/api/students/attendance-rate?studentId=${studentId}`);
			if (!response.ok) throw new Error('Failed to fetch attendance rate');
			const data = await response.json();
			attendanceRate = data.attendanceRateFormatted;
			attendanceStats = {
				attendanceRate: data.attendanceRate,
				totalSessions: data.totalSessions,
				totalAbsences: data.totalAbsences,
				presentSessions: data.presentSessions
			};
		} catch (err) {
			console.error('Error fetching attendance rate:', err);
		}
	};

	const fetchAbsences = async () => {
		try {
			isLoading = true;
			error = null;
			const params = new URLSearchParams({
				studentId: studentId.toString(),
				type: activeTypeFilter,
				status: selectedStatus,
				page: String(currentPage),
				limit: String(pageSize)
			});
			if (selectedPeriod !== 'all') {
				const startDate = new Date();
				startDate.setDate(startDate.getDate() - Number(selectedPeriod));
				//params.set('startDate', startDate.toISOString());
			}
			const response = await fetch(`/student/api/absences?${params.toString()}`);
			if (!response.ok) throw new Error('Failed to fetch absences');
			const data = await response.json();
			absenceRows = data.data;
			totalPages = data.pagination.pages;
			totalCount = data.pagination.total;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Unknown error';
		} finally {
			isLoading = false;
		}
	};

	onMount(async () => {
		await Promise.all([fetchAbsences(), fetchAttendanceRate()]);
	});

	const absenceColumns = [
		{ key: 'select', label: '', headerClass: 'w-12' },
		{ key: 'absenceDate', label: 'Période' },
		{ key: 'type', label: 'Type', align: 'center' },
		{ key: 'courseName', label: 'Cours' },
		{ key: 'justificationStatus', label: 'Justificatif' },
		{ key: 'actions', label: '', align: 'right', headerClass: 'w-12' }
	] satisfies TableColumn<AbsenceRecord>[];

	const statusPills: Record<string, string> = {
		'En attente': 'bg-amber-50 text-amber-700',
		Justifiée: 'bg-emerald-50 text-emerald-600',
		Injustifiée: 'bg-rose-50 text-rose-600',
		'Sans justification': 'bg-rose-50 text-rose-600',
		Approuvée: 'bg-emerald-50 text-emerald-600',
		Rejetée: 'bg-rose-100 text-rose-700'
	};

	const typePills: Record<string, string> = {
		Absence: 'bg-rose-50 text-rose-600',
		Retard: 'bg-sky-50 text-sky-700'
	};

	const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
		weekday: 'short',
		day: '2-digit',
		month: 'short',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
		hour12: false
	});

	const formatDateTime = (value: string | Date) => dateFormatter.format(new Date(value));

	// Render function for cells
	const cellRenderer = (
		row: TableRow,
		column: TableColumn,
		value: unknown,
		index: number
	): string => {
		const record = row as AbsenceRecord;
		if (column.key === 'select') {
			return `<input type="checkbox" class="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-500" ${selectedRowIds.has(record.id) ? 'checked' : ''} />`;
		}
		if (column.key === 'absenceDate') {
			const end = (record as any).absenceEndDate as string | undefined;
			if (!isValidDate(record.absenceDate)) {
				return '<p class="text-slate-400">—</p>';
			}
			const startTime = formatDateTime(record.absenceDate);
			const endTime = isValidDate(end) ? formatDateTime(end) : startTime;
			return `<div class="space-y-1 text-sm font-semibold text-slate-900">
				<p><span class="text-slate-500">Du</span> <span class="ml-2">${startTime}</span></p>
				<p><span class="text-slate-500">Au</span> <span class="ml-2">${endTime}</span></p>
			</div>`;
		}
		if (column.key === 'type') {
			return `<span class="rounded-full px-3 py-1 text-xs font-semibold ${typePills[record.type] || 'bg-slate-50 text-slate-600'}">
				${record.type}
			</span>`;
		}
		if (column.key === 'courseName') {
			return `<p class="font-semibold text-slate-900">${record.courseName || '—'}</p>`;
		}
		if (column.key === 'justificationStatus') {
			// Les retards n'ont pas besoin de justification
			if (record.type === 'Retard') {
				return '<p class="text-slate-400 text-xs">N/A</p>';
			}
			const statusClass = statusPills[record.justificationStatus] || 'bg-slate-50 text-slate-600';
			return `<span class="rounded-full px-3 py-1 text-xs font-semibold ${statusClass}">
				${record.justificationStatus}
			</span>`;
		}
		if (column.key === 'actions') {
			return `<div class="flex justify-end">
				<button type="button" class="rounded-full border border-slate-200 p-2 text-slate-500 hover:border-slate-300 hover:text-slate-700" aria-label="Afficher les actions">
					<i class="fa-solid fa-ellipsis-vertical"></i>
				</button>
			</div>`;
		}
		return `<span>${value ?? '—'}</span>`;
	};

	let selectedStatus: StatusFilterValue = 'all';
	let selectedStatusOption = statusOptions[0];
	let selectedPeriod = '30';
	let selectedPeriodOption = periodOptions[1];
	let activeTypeFilter: TypeFilterValue = 'all';
	const pageSize = 10;
	let currentPage = 1;
	let totalPages = 1;
	let totalCount = 0;
	let selectedRowIds = new Set<string>();
	let selectAllCheckbox: HTMLInputElement | undefined;

	const setStatusFilter = (option: { id: string; label: string }) => {
		selectedStatusOption = option;
		selectedStatus = option.id as StatusFilterValue;
		currentPage = 1;
		fetchAbsences();
	};

	const setPeriodFilter = (option: { id: string; label: string }) => {
		selectedPeriodOption = option;
		selectedPeriod = option.id;
		currentPage = 1;
		fetchAbsences();
	};

	const goToPrevious = () => {
		if (currentPage > 1) {
			currentPage -= 1;
			fetchAbsences();
		}
	};

	const goToNext = () => {
		if (currentPage < totalPages) {
			currentPage += 1;
			fetchAbsences();
		}
	};

	$: totalAbsencesCount = absenceRows.filter((r) => r.type === 'Absence').length;
	$: unjustifiedCount = absenceRows.filter(
		(r) =>
			r.justificationStatus === 'Sans justification' ||
			r.justificationStatus === 'Rejetée' ||
			r.justificationStatus === 'En attente'
	).length;
	$: justifiedCount = absenceRows.filter((r) => r.justificationStatus === 'Approuvée').length;

	$: absenceStats = [
		{
			label: 'Absences',
			value: String(totalAbsencesCount),
			iconClass: 'fa-solid fa-user-minus',
			iconBg: 'bg-indigo-50 text-indigo-600',
			iconRing: 'ring-indigo-100'
		},
		{
			label: 'Injustifiées',
			value: String(unjustifiedCount),
			iconClass: 'fa-solid fa-circle-exclamation',
			iconBg: 'bg-rose-50 text-rose-600',
			iconRing: 'ring-rose-100'
		},
		{
			label: 'Justifiées',
			value: String(justifiedCount),
			iconClass: 'fa-solid fa-file-circle-check',
			iconBg: 'bg-emerald-50 text-emerald-600',
			iconRing: 'ring-emerald-100'
		},
		{
			label: 'Taux de présence',
			value: attendanceRate,
			iconClass: 'fa-solid fa-user-check',
			iconBg: 'bg-emerald-50 text-emerald-600',
			iconRing: 'ring-emerald-100'
		}
	];

	$: visibleSelectedCount = absenceRows.filter((row) => selectedRowIds.has(row.id)).length;
	$: allVisibleSelected = absenceRows.length > 0 && visibleSelectedCount === absenceRows.length;
	$: partiallySelected = visibleSelectedCount > 0 && !allVisibleSelected;
	$: if (selectAllCheckbox) {
		selectAllCheckbox.indeterminate = partiallySelected;
		selectAllCheckbox.checked = allVisibleSelected;
	}
</script>

<section class="space-y-8">
	<header class="space-y-2">
		<div>
			<p class="text-sm font-semibold tracking-wide text-slate-500 uppercase">Suivi des absences</p>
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
				iconClass={stat.iconClass}
				iconBg={stat.iconBg}
				iconRing={stat.iconRing}
			/>
		{/each}
	</div>

	<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
		<div
			class="flex flex-col gap-4 border-b border-slate-100 px-6 py-5 lg:flex-row lg:items-center lg:justify-between"
		>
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
						<div
							class="absolute right-0 z-10 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1 text-sm shadow-lg"
						>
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
										<svg
											viewBox="0 0 20 20"
											fill="none"
											stroke="currentColor"
											stroke-width="1.5"
											class="h-4 w-4 text-slate-900"
										>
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
						<div
							class="absolute right-0 z-10 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1 text-sm shadow-lg"
						>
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
										<svg
											viewBox="0 0 20 20"
											fill="none"
											stroke="currentColor"
											stroke-width="1.5"
											class="h-4 w-4 text-slate-900"
										>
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
		<div class="px-2 pt-4 pb-2 sm:px-4">
			{#if isLoading}
				<div class="py-12 text-center">
					<p class="text-slate-500">Chargement des données...</p>
				</div>
			{:else if error}
				<div class="py-12 text-center">
					<p class="text-red-600">Erreur : {error}</p>
					<button
						type="button"
						class="mt-4 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
						on:click={fetchAbsences}
					>
						Réessayer
					</button>
				</div>
			{:else}
				<Table
					columns={absenceColumns}
					rows={absenceRows}
					caption="Liste des absences et retards"
					emptyMessage="Aucune absence à afficher"
					tableWrapperClass="rounded-2xl"
					{cellRenderer}
				/>
			{/if}
		</div>
		<div class="border-t border-slate-100 px-6 py-4">
			<div
				class="flex flex-col gap-4 text-sm text-slate-600 md:flex-row md:items-center md:justify-between"
			>
				<p>
					{#if totalCount === 0}
						Aucun enregistrement à afficher.
					{:else}
						Affichage de {(currentPage - 1) * pageSize + 1} à {Math.min(
							currentPage * pageSize,
							totalCount
						)} sur {totalCount} entrée{totalCount > 1 ? 's' : ''}.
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
					<span class="text-sm font-medium text-slate-500">Page {totalCount > 0 ? currentPage : 0} / {totalPages}</span>
					<button
						type="button"
						class="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
						disabled={currentPage === totalPages || totalCount === 0}
						on:click={goToNext}
					>
						Suivant
						<i class="fa-solid fa-arrow-right"></i>
					</button>
				</div>
			</div>
		</div>
	</div>
</section>
