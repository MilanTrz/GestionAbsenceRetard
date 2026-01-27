<script lang="ts">
	import { onMount } from 'svelte';
	import Card from '$lib/components/Card.svelte';
	import Table from '$lib/components/Table.svelte';
	import SelectButton from '$lib/components/SelectButton.svelte';
	import type { TableColumn, TableRow } from '$lib/types/table';
	import type { AbsenceRecord, StatusFilterValue, TypeFilterValue } from '$lib/types/absences';
	import { statusPills, typePills, formatDateTime } from '$lib/utils/ui-constants';
	import { sessionStore } from '$lib/store/sessionStore';

	const session = sessionStore.get();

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
		{ key: 'absenceDate', label: 'Période' },
		{ key: 'type', label: 'Type', align: 'center' },
		{ key: 'courseName', label: 'Cours' },
		{ key: 'reason', label: 'Motif' },
		{ key: 'justificationStatus', label: 'Justificatif' },
		{ key: 'actions', label: '', align: 'right', headerClass: 'w-12' }
	] satisfies TableColumn<AbsenceRecord>[];

	// Render function for cells
	const cellRenderer = (
		row: TableRow,
		column: TableColumn,
		value: unknown,
		index: number
	): string => {
		const record = row as AbsenceRecord;
		if (column.key === 'absenceDate') {
			const end = (record as any).absenceEndDate as string | undefined;
			if (!isValidDate(record.absenceDate)) {
				return '<p class="text-slate-400">Pas de date fournie</p>';
			}
			const startTime = formatDateTime(record.absenceDate);
			const endTime = isValidDate(end) ? formatDateTime(end) : startTime;
			
			if (record.type === 'Retard') {
				return `<p class="text-sm font-semibold text-slate-900"><span class="text-slate-500">Le</span> <span class="ml-2">${startTime}</span></p>`;
			}
			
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
			const courses = record.courses || [];
			if (courses.length === 0 && !record.courseName) {
				return '<p class="text-slate-400">Pas de cours</p>';
			}
			const visible = courses.length > 0 ? courses.slice(0, 2) : [{ courseName: record.courseName }];
			const extraCount = courses.length > visible.length ? courses.length - visible.length : 0;
			const courseItems = visible
				.map((course) => `<p class="text-sm font-semibold text-slate-900">${course.courseName || 'Cours'}</p>`)
				.join('');
			const extras = extraCount > 0 ? `<span class="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">+${extraCount}</span>` : '';
			const evaluationBadge = record.hasEvaluationImpact
				? '<span class="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700"><i class="fa-solid fa-star text-[10px]"></i>Eval</span>'
				: '';
			return `<div class="flex flex-wrap items-center gap-2">${courseItems}${extras}${evaluationBadge}</div>`;
		}
		if (column.key === 'reason') {
			const reason = record.reason || 'Pas de motif fourni';
			return `<p class="text-sm text-slate-700">${reason}</p>`;
		}
		if (column.key === 'justificationStatus') {
			if (record.type === 'Retard') {
				return `<p class="text-slate-400 text-xs">N/A</p>`;
			}
			const statusClass = statusPills[record.justificationStatus] || 'bg-slate-50 text-slate-600';
			return `<span class="rounded-full px-3 py-1 text-xs font-semibold ${statusClass}">
				${record.justificationStatus}
			</span>`;
		}
		if (column.key === 'actions') {
			if (record.type === 'Retard') {
				return `<div class="flex justify-end"></div>`;
			}
			
			const hasJustif = record.hasJustification === true;
			const isJustified = record.isJustified === true;
			
			if (hasJustif) {
				return `<div class="flex justify-end">
					<button type="button" class="rounded-full border border-slate-200 p-2 text-slate-500 hover:border-slate-300 hover:text-slate-700" aria-label="Voir le justificatif" data-action-type="view" data-action-id="${record.id}">
						<i class="fa-solid fa-eye"></i>
					</button>
				</div>`;
			} else if (isJustified) {
				return `<div class="flex justify-end"></div>`;
			} else {
				return `<div class="flex justify-end">
					<button type="button" class="rounded-full border border-slate-200 p-2 text-slate-500 hover:border-slate-300 hover:text-slate-700" aria-label="Ajouter un justificatif" data-action-type="add" data-action-id="${record.id}">
						<i class="fa-solid fa-plus"></i>
					</button>
				</div>`;
			}
		}
		return `<span>${value ?? '-'}</span>`;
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
		(r) => r.type === 'Absence' && r.justificationStatus === 'Injustifiée'
	).length;
	$: justifiedCount = absenceRows.filter((r) => r.type === 'Absence' && r.justificationStatus === 'Justifiée').length;

	$: absenceStats = [
		{ label: 'Absences', value: String(totalAbsencesCount), iconClass: 'fa-solid fa-user-minus', iconBg: 'bg-indigo-50 text-indigo-600', iconRing: 'ring-indigo-100' },
		{ label: 'Injustifiées', value: String(unjustifiedCount), iconClass: 'fa-solid fa-circle-exclamation', iconBg: 'bg-rose-50 text-rose-600', iconRing: 'ring-rose-100' },
		{ label: 'Justifiées', value: String(justifiedCount), iconClass: 'fa-solid fa-file-circle-check', iconBg: 'bg-emerald-50 text-emerald-600', iconRing: 'ring-emerald-100' },
		{ label: 'Taux de présence', value: attendanceRate, iconClass: 'fa-solid fa-user-check', iconBg: 'bg-emerald-50 text-emerald-600', iconRing: 'ring-emerald-100' }
	];

	const handleTableClick = (event: MouseEvent) => {
		const target = event.target as HTMLElement;
		const button = target.closest('button');
		if (!button) return;
		const actionId = button.getAttribute('data-action-id');
		const actionType = button.getAttribute('data-action-type');
		if (actionId) {
			const record = absenceRows.find(r => r.id === actionId);
			if (record) {
				console.log('Clicked action:', actionType, 'for record:', record);
				if (actionType === 'add') {
					// Ouvrir Declare avec préremplissage
					try {
						const dateObj = new Date(record.absenceDate);
						if (isNaN(dateObj.getTime())) {
							console.error('Invalid absenceDate:', record.absenceDate);
							alert('Erreur: date invalide');
							return;
						}
						const dateStr = dateObj.toISOString().split('T')[0];
						const params = new URLSearchParams({
							cat: 'declare',
							absenceId: record.id,
							startDate: dateStr,
							startTime: dateObj.toTimeString().slice(0, 5)
						});
						console.log('Navigating to:', `/student?${params.toString()}`);
						window.location.href = `/student?${params.toString()}`;
					} catch (err) {
						console.error('Error in add action:', err);
						alert('Erreur lors de l\'ouverture du formulaire');
					}
				} else if (actionType === 'view') {
					// TODO: Afficher modal justificatif
					console.log('Voir justificatif pour:', record);
				}
			}
		}
	};
</script>

<section class="space-y-8">
	<header class="space-y-2">
		<div>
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
							if (filter.value === 'Retard') {
								selectedStatus = 'all';
								selectedStatusOption = statusOptions[0];
							}
							fetchAbsences();
						}}
					>
						{filter.label}
					</button>
				{/each}
			</div>
			<div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
				<SelectButton
					options={statusOptions}
					selected={selectedStatusOption}
					placeholder="Statut"
					onSelect={setStatusFilter}
					disabled={activeTypeFilter === 'Retard'}
				/>
				<SelectButton
					options={periodOptions}
					selected={selectedPeriodOption}
					placeholder="Période"
					onSelect={setPeriodFilter}
				/>
				<button
					type="button"
					class="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800"
					on:click={() => {
						window.location.href = `/student?cat=declare`;
					}}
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
				<!-- svelte-ignore a11y-click-events-have-key-events -->
				<div on:click={handleTableClick} role="presentation">
					<Table
						columns={absenceColumns}
						rows={absenceRows}
						caption="Liste des absences et retards"
						emptyMessage="Aucune absence à afficher"
						tableWrapperClass="rounded-2xl"
						{cellRenderer}
					/>
				</div>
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
					<span class="text-sm font-medium text-slate-500"
						>Page {totalCount > 0 ? currentPage : 0} / {totalPages}</span
					>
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
