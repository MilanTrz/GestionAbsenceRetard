<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import Card from '$lib/components/Card.svelte';
	import Table from '$lib/components/Table.svelte';
	import SelectButton from '$lib/components/SelectButton.svelte';
	import SubmitJustificationModal from './SubmitJustificationModal.svelte';
	import type { TableColumn, TableRow } from '$lib/types/table';
	import type {
		LackRecord,
		JustificationRecord,
		JustificationStatusFilter
	} from '$lib/types/absences';
	import { sessionStore } from '$lib/store/sessionStore';

	const session = sessionStore.get();
	const studentId = session?.userId || 1;

	let justifications: JustificationRecord[] = [];
	let absenceOptions: LackRecord[] = [];
	let isLoading = true;
	let error: string | null = null;

	let showSubmitModal = false;
	let preselectedAbsenceId: string | null = null;

	let selectedStatus: JustificationStatusFilter = 'all';
	let selectedPeriod = 'month';
	const pageSize = 10;
	let currentPage = 1;
	let totalPages = 1;
	let totalCount = 0;

	const statusOptions: { id: string; label: string }[] = [
		{ id: 'all', label: 'Tous les statuts' },
		{ id: 'En attente', label: 'En attente' },
		{ id: 'Approuvée', label: 'Approuvés' },
		{ id: 'Rejetée', label: 'Rejetés' }
	];

	const periodOptions: { id: string; label: string }[] = [
		{ id: 'week', label: 'Cette semaine' },
		{ id: 'month', label: 'Ce mois' },
		{ id: 'semester', label: 'Ce semestre' },
		{ id: 'year', label: 'Cette année' },
		{ id: 'all', label: 'Tout' }
	];

	let selectedStatusOption = statusOptions[0];
	let selectedPeriodOption = periodOptions[1];

	const fetchJustifications = async () => {
		try {
			isLoading = true;
			error = null;
			const params = new URLSearchParams({
				studentId: studentId.toString(),
				status: selectedStatus,
				period: selectedPeriod,
				page: String(currentPage),
				limit: String(pageSize)
			});
			const response = await fetch(`/api/students/justifications?${params.toString()}`);
			if (!response.ok) throw new Error('Failed to fetch justifications');
			const data = await response.json();
			justifications = data.data;
			totalPages = data.pagination.pages;
			totalCount = data.pagination.total;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Unknown error';
		} finally {
			isLoading = false;
		}
	};

	const fetchAbsenceOptions = async () => {
		try {
			const params = new URLSearchParams({
				studentId: studentId.toString(),
				type: 'Absence',
				status: 'all',
				page: '1',
				limit: '100'
			});
			const response = await fetch(`/api/students/absences?${params.toString()}`);
			if (!response.ok) throw new Error('Failed to fetch absences');
			const data = await response.json();
			absenceOptions = (data.data || []).filter((absence: LackRecord) => !absence.hasJustification);
		} catch (err) {
			console.error('Error fetching absences:', err);
		}
	};

	onMount(async () => {
		const params = $page.url.searchParams;
		const absenceIdParam = params.get('absenceId');
		await Promise.all([fetchJustifications(), fetchAbsenceOptions()]);
		if (absenceIdParam) {
			preselectedAbsenceId = absenceIdParam;
			showSubmitModal = true;
		}
	});

	$: totalJustifications = justifications.length;
	$: pendingCount = justifications.filter((j) => j.status === 'En attente').length;
	$: approvedCount = justifications.filter((j) => j.status === 'Approuvée').length;
	$: rejectedCount = justifications.filter((j) => j.status === 'Rejetée').length;

	$: justificationStats = [
		{
			label: 'Total justificatifs',
			value: String(totalJustifications),
			iconClass: 'fa-solid fa-file',
			iconBg: 'bg-slate-100 text-slate-700',
			iconRing: 'ring-slate-200'
		},
		{
			label: 'En attente',
			value: String(pendingCount),
			iconClass: 'fa-solid fa-clock',
			iconBg: 'bg-amber-50 text-amber-600',
			iconRing: 'ring-amber-100'
		},
		{
			label: 'Approuvés',
			value: String(approvedCount),
			iconClass: 'fa-solid fa-circle-check',
			iconBg: 'bg-emerald-50 text-emerald-600',
			iconRing: 'ring-emerald-100'
		},
		{
			label: 'Rejetés',
			value: String(rejectedCount),
			iconClass: 'fa-solid fa-circle-xmark',
			iconBg: 'bg-rose-50 text-rose-600',
			iconRing: 'ring-rose-100'
		}
	];

	const setStatusFilter = (option: { id: string; label: string }) => {
		selectedStatusOption = option;
		selectedStatus = option.id as JustificationStatusFilter;
		currentPage = 1;
		fetchJustifications();
	};

	const setPeriodFilter = (option: { id: string; label: string }) => {
		selectedPeriodOption = option;
		selectedPeriod = option.id;
		currentPage = 1;
		fetchJustifications();
	};

	const goToPrevious = () => {
		if (currentPage > 1) {
			currentPage -= 1;
			fetchJustifications();
		}
	};

	const goToNext = () => {
		if (currentPage < totalPages) {
			currentPage += 1;
			fetchJustifications();
		}
	};

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return new Intl.DateTimeFormat('fr-FR', {
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		}).format(date);
	};

	const formatDateRange = (startDate: string, endDate?: string) => {
		const startDateObj = new Date(startDate);
		const endDateObj = endDate ? new Date(endDate) : startDateObj;

		const isSameDay =
			startDateObj.getFullYear() === endDateObj.getFullYear() &&
			startDateObj.getMonth() === endDateObj.getMonth() &&
			startDateObj.getDate() === endDateObj.getDate();

		const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});

		const timeFormatter = new Intl.DateTimeFormat('fr-FR', {
			hour: '2-digit',
			minute: '2-digit'
		});

		if (isSameDay) {
			return `le ${dateFormatter.format(startDateObj)} de ${timeFormatter.format(startDateObj)} à ${timeFormatter.format(endDateObj)}`;
		} else {
			return `du ${dateFormatter.format(startDateObj)} à ${timeFormatter.format(startDateObj)} au ${dateFormatter.format(endDateObj)} à ${timeFormatter.format(endDateObj)}`;
		}
	};

	const getStatusBadgeClass = (status: string) => {
		switch (status) {
			case 'En attente':
				return 'bg-amber-50 text-amber-700 border-amber-200';
			case 'Approuvée':
				return 'bg-emerald-50 text-emerald-700 border-emerald-200';
			case 'Rejetée':
				return 'bg-rose-50 text-rose-700 border-rose-200';
			default:
				return 'bg-slate-50 text-slate-700 border-slate-200';
		}
	};

	const getStatusLabel = (status: string) => {
		switch (status) {
			case 'Approuvée':
				return 'Approuvé';
			default:
				return status;
		}
	};

	const justificationColumns = [
		{ key: 'absence', label: "Période d'absence" },
		{ key: 'dateSubmitted', label: 'Déposé le', align: 'center' as const, headerClass: 'w-40' },
		{ key: 'status', label: 'Statut', align: 'center' as const, headerClass: 'w-32' },
		{ key: 'comment', label: 'Commentaire' },
		{ key: 'actions', label: '', align: 'right' as const, headerClass: 'w-24' }
	] satisfies TableColumn<JustificationRecord>[];

	const cellRenderer = (row: TableRow, column: TableColumn, value: unknown): string => {
		const justification = row as JustificationRecord;
		if (column.key === 'absence') {
			const dateRange = formatDateRange(
				justification.absenceStartDate,
				justification.absenceEndDate
			);
			return `<p class="text-sm font-semibold text-slate-900">${dateRange}</p>`;
		}
		if (column.key === 'dateSubmitted') {
			return `<p class="text-sm text-slate-600">${formatDate(justification.dateSubmitted)}</p>`;
		}
		if (column.key === 'status') {
			const statusClass = getStatusBadgeClass(justification.status);
			const statusLabel = getStatusLabel(justification.status);
			return `<span class="inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${statusClass}">
				${statusLabel}
			</span>`;
		}
		if (column.key === 'comment') {
			return `<p class="text-sm text-slate-600">${justification.comment || 'Pas de commentaire'}</p>`;
		}
		if (column.key === 'actions') {
			const hasFile = Boolean(justification.documentUrl);
			return `<div class="flex items-center justify-end gap-1">
				<button type="button" class="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700" aria-label="Voir" data-action="view" data-id="${justification.id}" ${hasFile ? '' : 'disabled'}>
					<i class="fa-solid fa-eye"></i>
				</button>
				<button type="button" class="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700" aria-label="Télécharger" data-action="download" data-id="${justification.id}" ${hasFile ? '' : 'disabled'}>
					<i class="fa-solid fa-download"></i>
				</button>
			</div>`;
		}
		return `<span>${value ?? '-'}</span>`;
	};

	const handleTableClick = (event: MouseEvent) => {
		const target = event.target as HTMLElement;
		const button = target.closest('button');
		if (!button) return;
		const action = button.getAttribute('data-action');
		const id = button.getAttribute('data-id');
		if (!action || !id) return;
		const justification = justifications.find((j) => j.id === id);
		if (!justification) return;
		if (!justification.documentUrl) return;
		if (action === 'view') {
			window.open(justification.documentUrl, '_blank');
		}
		if (action === 'download') {
			// Télécharger le fichier
			const link = document.createElement('a');
			link.href = justification.documentUrl;
			link.download = justification.documentUrl.split('/').pop() || 'justificatif.pdf';
			link.click();
		}
	};
</script>

<section class="space-y-8">
	<header class="space-y-2">
		<div>
			<h1 class="text-3xl font-semibold text-slate-900">Justificatifs d'absence</h1>
			<p class="text-base text-slate-500">
				Déposez un justificatif pour une absence et suivez son traitement.
			</p>
		</div>
	</header>

	<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
		{#each justificationStats as stat}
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
			<div class="text-sm text-slate-500">Historique des justificatifs</div>
			<div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
				<SelectButton
					options={statusOptions}
					selected={selectedStatusOption}
					placeholder="Statut"
					onSelect={setStatusFilter}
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
						preselectedAbsenceId = null;
						showSubmitModal = true;
					}}
				>
					<i class="fa-solid fa-plus"></i>
					Nouveau justificatif
				</button>
			</div>
		</div>

		<!-- svelte-ignore a11y-click-events-have-key-events -->
		<!-- svelte-ignore a11y-no-static-element-interactions -->
		<div class="px-2 pt-4 pb-2 sm:px-4" on:click={handleTableClick}>
			{#if isLoading}
				<div class="py-12 text-center">
					<p class="text-slate-500">Chargement des données...</p>
				</div>
			{:else if error && justifications.length === 0}
				<div class="py-12 text-center">
					<p class="text-red-600">Erreur : {error}</p>
					<button
						type="button"
						class="mt-4 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
						on:click={fetchJustifications}
					>
						Réessayer
					</button>
				</div>
			{:else}
				<Table
					columns={justificationColumns}
					rows={justifications}
					caption="Liste des justificatifs d'absence"
					emptyMessage="Aucun justificatif à afficher"
					tableWrapperClass="rounded-2xl"
					{cellRenderer}
					striped={true}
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
						)} sur {totalCount} justificatif{totalCount > 1 ? 's' : ''}.
					{/if}
				</p>
				<div class="flex items-center gap-3">
					<button
						type="button"
						class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
						disabled={currentPage === 1}
						on:click={goToPrevious}
					>
						Précédent
					</button>
					<span class="text-sm font-medium text-slate-500"
						>Page {totalCount > 0 ? currentPage : 0} / {totalPages}</span
					>
					<button
						type="button"
						class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
						disabled={currentPage === totalPages || totalCount === 0}
						on:click={goToNext}
					>
						Suivant
					</button>
				</div>
			</div>
		</div>
	</div>
</section>

<SubmitJustificationModal
	isOpen={showSubmitModal}
	{absenceOptions}
	{preselectedAbsenceId}
	onClose={() => {
		showSubmitModal = false;
		preselectedAbsenceId = null;
	}}
	onSuccess={() => {
		fetchJustifications();
		fetchAbsenceOptions();
	}}
/>
