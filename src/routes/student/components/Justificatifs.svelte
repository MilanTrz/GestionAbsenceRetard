<script lang="ts">
	import { onMount } from 'svelte';
	import Card from '$lib/components/Card.svelte';
	import Table from '$lib/components/Table.svelte';
	import type { TableColumn, TableRow } from '$lib/types/table';
	import type { JustificationRecord, JustificationStatusFilter } from '$lib/types/absences';
	import { sessionStore } from '$lib/store/sessionStore';

	const session = sessionStore.get();

	let justifications: JustificationRecord[] = [];
	let isLoading = true;
	let error: string | null = null;
	const studentId = session?.userId || 1;

	let selectedStatus: JustificationStatusFilter = 'all';
	let selectedPeriod = 'month';
	const pageSize = 10;
	let currentPage = 1;
	let totalPages = 1;
	let totalCount = 0;
	let isStatusMenuOpen = false;
	let isPeriodMenuOpen = false;

	const statusOptions: { label: string; value: JustificationStatusFilter }[] = [
		{ label: 'Tous', value: 'all' },
		{ label: 'En attente', value: 'En attente' },
		{ label: 'Approuvés', value: 'Approuvée' },
		{ label: 'Rejetés', value: 'Rejetée' }
	];

	const periodOptions = [
		{ label: 'Ce mois', value: 'month' },
		{ label: 'Ce trimestre', value: 'quarter' },
		{ label: 'Cette année', value: 'year' },
		{ label: 'Tout', value: 'all' }
	];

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
			const response = await fetch(`/student/api/justifications?${params.toString()}`);
			if (!response.ok) throw new Error('Failed to fetch justifications');
			const data = await response.json();
			justifications = data.data;
			totalPages = data.pagination.pages;
			totalCount = data.pagination.total;
		} catch (err) {
			error = err instanceof Error ? err.message : 'Unknown error';
			// Mock data for development
			justifications = [
				{
					id: '1',
					title: 'Absence médicale',
					description: 'Consultation médecin',
					dateSubmitted: '2025-03-16T10:00:00Z',
					status: 'En attente',
					absenceStartDate: '2025-03-15T08:00:00Z',
					absenceEndDate: '2025-03-18T18:00:00Z',
					documentUrl: '/documents/medical-cert-1.pdf'
				},
				{
					id: '2',
					title: 'Rendez-vous administratif',
					description: 'Préfecture',
					dateSubmitted: '2025-03-11T14:30:00Z',
					status: 'Approuvée',
					absenceStartDate: '2025-03-10T09:00:00Z',
					documentUrl: '/documents/admin-2.pdf'
				},
				{
					id: '3',
					title: 'Transport en panne',
					description: 'Grève transports',
					dateSubmitted: '2025-03-06T08:15:00Z',
					status: 'Approuvée',
					absenceStartDate: '2025-03-05T08:00:00Z',
					documentUrl: '/documents/transport-3.pdf'
				},
				{
					id: '4',
					title: 'Panne de réveil',
					description: 'Maison',
					dateSubmitted: '2025-03-11T10:00:00Z',
					status: 'Rejetée',
					absenceStartDate: '2024-12-15T08:00:00Z',
					rejectionReason: 'Si le justificatif est rejeté, l\'étudiant a la possibilité de reconner un autre justificatif + l\'étudiant reçoit une notification'
				}
			];
			totalCount = justifications.length;
			totalPages = 1;
			error = null;
		} finally {
			isLoading = false;
		}
	};

	onMount(async () => {
		await fetchJustifications();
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

	const setStatusFilter = (value: JustificationStatusFilter) => {
		selectedStatus = value;
		currentPage = 1;
		isStatusMenuOpen = false;
		fetchJustifications();
	};

	const setPeriodFilter = (value: string) => {
		selectedPeriod = value;
		currentPage = 1;
		isPeriodMenuOpen = false;
		fetchJustifications();
	};

	const getStatusLabel = (value: JustificationStatusFilter) =>
		statusOptions.find((option) => option.value === value)?.label ?? 'Statut';

	const getPeriodLabel = (value: string) =>
		periodOptions.find((option) => option.value === value)?.label ?? 'Période';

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
		const start = formatDate(startDate);
		if (!endDate) return start;
		const end = formatDate(endDate);
		return `du ${start} au ${end}`;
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

	const getStatusLabel2 = (status: string) => {
		switch (status) {
			case 'Approuvée':
				return 'Approuvé';
			default:
				return status;
		}
	};

	let showRejectionModal = false;
	let selectedRejection: JustificationRecord | null = null;

	const showRejectionReason = (justification: JustificationRecord) => {
		selectedRejection = justification;
		showRejectionModal = true;
	};

	// Colonnes du tableau
	const justificationColumns = [
		{ key: 'icon', label: '', headerClass: 'w-16' },
		{ key: 'details', label: 'Justificatif' },
		{ key: 'status', label: 'Statut', align: 'center' as const, headerClass: 'w-40' },
		{ key: 'actions', label: '', align: 'right' as const, headerClass: 'w-32' }
	] satisfies TableColumn<JustificationRecord>[];

	// Renderer pour les cellules du tableau
	const cellRenderer = (row: TableRow, column: TableColumn, value: unknown, index: number): string => {
		const justification = row as JustificationRecord;
		
		if (column.key === 'icon') {
			return `<div class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
				<i class="fa-solid fa-file text-lg"></i>
			</div>`;
		}
		
		if (column.key === 'details') {
			const dateRange = formatDateRange(justification.absenceStartDate, justification.absenceEndDate);
			const submitDate = formatDate(justification.dateSubmitted);
			const rejectionButton = justification.status === 'Rejetée' && justification.rejectionReason 
				? `<button type="button" class="mt-2 text-xs text-rose-600 hover:text-rose-700 underline" data-rejection-id="${justification.id}">
					Voir la raison du rejet
				</button>` 
				: '';
			
			return `<div class="space-y-1">
				<h3 class="text-base font-semibold text-slate-900">${justification.title}</h3>
				<p class="text-sm text-slate-600">${justification.description} - ${dateRange}</p>
				<p class="text-xs text-slate-500">Soumis le ${submitDate}</p>
				${rejectionButton}
			</div>`;
		}
		
		if (column.key === 'status') {
			const statusClass = getStatusBadgeClass(justification.status);
			const statusLabel = getStatusLabel2(justification.status);
			return `<span class="inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${statusClass}">
				${statusLabel}
			</span>`;
		}
		
		if (column.key === 'actions') {
			return `<div class="flex items-center justify-end gap-1">
				<button type="button" class="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700" aria-label="Voir" data-action="view" data-id="${justification.id}">
					<i class="fa-solid fa-eye"></i>
				</button>
				<button type="button" class="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700" aria-label="Télécharger" data-action="download" data-id="${justification.id}">
					<i class="fa-solid fa-download"></i>
				</button>
				<button type="button" class="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700" aria-label="Plus d'actions" data-action="more" data-id="${justification.id}">
					<i class="fa-solid fa-ellipsis-vertical"></i>
				</button>
			</div>`;
		}
		
		return `<span>${value ?? '—'}</span>`;
	};

	// Gestionnaire de clics pour les boutons dans le tableau
	const handleTableClick = (event: MouseEvent) => {
		const target = event.target as HTMLElement;
		const button = target.closest('button');
		
		if (!button) return;
		
		// Gestion du bouton de rejet
		const rejectionId = button.getAttribute('data-rejection-id');
		if (rejectionId) {
			const justification = justifications.find(j => j.id === rejectionId);
			if (justification) {
				showRejectionReason(justification);
			}
			return;
		}
		
		// Gestion des autres actions
		const action = button.getAttribute('data-action');
		const id = button.getAttribute('data-id');
		
		if (action && id) {
			const justification = justifications.find(j => j.id === id);
			if (!justification) return;
			
			switch (action) {
				case 'view':
					console.log('Voir le justificatif:', justification);
					// TODO: Implémenter la visualisation
					break;
				case 'download':
					console.log('Télécharger le justificatif:', justification);
					// TODO: Implémenter le téléchargement
					break;
				case 'more':
					console.log('Plus d\'actions pour:', justification);
					// TODO: Implémenter le menu d'actions
					break;
			}
		}
	};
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
			<p class="text-sm font-semibold uppercase tracking-wide text-slate-500">
				Gestion des Absences
			</p>
			<h1 class="text-3xl font-semibold text-slate-900">Justificatifs d'absence</h1>
			<p class="text-base text-slate-500">
				Gérez vos justificatifs d'absence et suivez leur statut.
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
			<div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
				<div class="relative">
					<button
						type="button"
						class="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:border-slate-300"
						on:click|stopPropagation={() => {
							isStatusMenuOpen = !isStatusMenuOpen;
							isPeriodMenuOpen = false;
						}}
					>
						<span class="text-slate-500">Statut:</span>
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
							class="absolute left-0 z-10 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1 text-sm shadow-lg"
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
						<span class="text-slate-500">Période:</span>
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
							class="absolute left-0 z-10 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1 text-sm shadow-lg"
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
				<div class="relative">
					<input
						type="text"
						placeholder="Rechercher..."
						class="rounded-full border border-slate-200 bg-white px-5 py-2 text-sm text-slate-700 placeholder-slate-400 shadow-sm focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-100"
					/>
				</div>
			</div>
			<button
				type="button"
				class="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800"
			>
				<i class="fa-solid fa-plus"></i>
				Nouveau justificatif
			</button>
		</div>

		<!-- svelte-ignore a11y-click-events-have-key-events -->
		<!-- svelte-ignore a11y-no-static-element-interactions -->
		<div class="px-2 pb-2 pt-4 sm:px-4" on:click={handleTableClick}>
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

{#if showRejectionModal && selectedRejection}
	<!-- svelte-ignore a11y-click-events-have-key-events -->
	<!-- svelte-ignore a11y-no-static-element-interactions -->
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
		on:click={() => {
			showRejectionModal = false;
			selectedRejection = null;
		}}
	>
		<!-- svelte-ignore a11y-click-events-have-key-events -->
		<!-- svelte-ignore a11y-no-static-element-interactions -->
		<div
			class="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
			on:click|stopPropagation
		>
			<div class="mb-4 flex items-center justify-between">
				<h2 class="text-xl font-semibold text-slate-900">Raison du rejet</h2>
				<button
					type="button"
					class="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
					aria-label="Fermer"
					on:click={() => {
						showRejectionModal = false;
						selectedRejection = null;
					}}
				>
					<i class="fa-solid fa-xmark"></i>
				</button>
			</div>
			<p class="text-sm text-slate-700">
				{selectedRejection.rejectionReason}
			</p>
			<div class="mt-6 flex justify-end gap-3">
				<button
					type="button"
					class="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
					on:click={() => {
						showRejectionModal = false;
						selectedRejection = null;
					}}
				>
					Fermer
				</button>
				<button
					type="button"
					class="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
				>
					Soumettre un nouveau justificatif
				</button>
			</div>
		</div>
	</div>
{/if}
