<script lang="ts">
	import { onMount } from 'svelte';
	import Card from '$lib/components/Card.svelte';
	import Table from '$lib/components/Table.svelte';
	import type { TableColumn, TableRow } from '$lib/types/table';
	import type { AlertBanner, DashboardAbsenceRow, Notification, NotificationData } from '$lib/types/dashboard';
	import { statusPills, typePills, formatHistoryDate } from '$lib/utils/ui-constants';
	import { sessionStore } from '$lib/store/sessionStore';

	const session = sessionStore.get();

	let stats = { totalAbsences: 0, justified: 0, unjustified: 0, pending: 0 };
	let absencesHistory: DashboardAbsenceRow[] = [];
	let alerts: AlertBanner[] = [];
	let notifications: Notification[] = [];
	let isLoading = true;
	let error: string | null = null;
	const studentId = session?.userId || 1;

	type Semester = {
		id: string;
		label: string;
		year: number;
		semester: number;
	};

	let semesterOptions: Semester[] = [];
	let selectedSemester: Semester | null = null;
	let isSemesterMenuOpen = false;
	let noFormationMessage: string | null = null;

	const fetchSemesters = async () => {
		try {
			const response = await fetch(`/api/semesters?studentId=${studentId}`);
			if (!response.ok) throw new Error('Failed to fetch semesters');
			const data = await response.json();
			semesterOptions = data.semesters || [];
			noFormationMessage = data.message || null;
			if (semesterOptions.length > 0) {
				selectedSemester = semesterOptions[0];
			}
		} catch (err) {
			console.error('Error fetching semesters:', err);
		}
	};

	const fetchDashboardData = async () => {
		try {
			isLoading = true;
			error = null;
			const response = await fetch(`/student/api/dashboard?studentId=${studentId}`);
			if (!response.ok) throw new Error('Failed to fetch dashboard data');
			const data = await response.json();
			stats = data.stats;
			absencesHistory = data.absenceHistory;
			alerts = data.alerts.map((alert: any) => ({
				type: 'info',
				title: alert.type,
				description: alert.message
			}));

			// Fetch notifications
			const notifResponse = await fetch(`/student/api/notifications?studentId=${studentId}`);
			if (notifResponse.ok) {
				const notifData = await notifResponse.json();
				notifications = formatNotifications(notifData.notifications);
			}
		} catch (err) {
			error = err instanceof Error ? err.message : 'Unknown error';
		} finally {
			isLoading = false;
		}
	};

	const formatNotifications = (notifData: NotificationData[]): Notification[] => {
		const typeColorMap: Record<string, string> = {
			CONVOCATION: 'bg-amber-400',
			ALERTE: 'bg-rose-400',
			RAPPEL: 'bg-sky-400',
			INFO: 'bg-emerald-400'
		};

		return notifData.map((notif) => {
			const date = new Date(notif.dateNotification);
			const now = new Date();
			const diffTime = Math.abs(now.getTime() - date.getTime());
			const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
			const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));

			let timeAgo = 'récemment';
			if (diffHours < 24) {
				timeAgo = diffHours === 1 ? 'il y a 1 heure' : `il y a ${diffHours} heures`;
			} else if (diffDays === 1) {
				timeAgo = 'il y a 1 jour';
			} else if (diffDays < 30) {
				timeAgo = `il y a ${diffDays} jours`;
			}

			return {
				title: `${notif.type === 'CONVOCATION' ? 'Convocation' : notif.type} - ${notif.motif}`,
				detail: notif.compteRendu || `Par ${notif.createdBy}`,
				timeAgo,
				dotColor: typeColorMap[notif.type] || 'bg-slate-400'
			};
		});
	};

	onMount(async () => {
		await Promise.all([fetchSemesters(), fetchDashboardData()]);
	});

	const absencesColumns = [
		{ key: 'absenceDate', label: 'Période' },
		{ key: 'type', label: 'Type', align: 'left' },
		{ key: 'courseName', label: 'Cours' },
		{ key: 'justificationStatus', label: 'Justificatif', cellClass: 'text-slate-500' }
	] satisfies TableColumn<DashboardAbsenceRow>[];

	// Render function for table cells
	const cellRenderer = (
		row: TableRow,
		column: TableColumn,
		value: unknown,
		index: number
	): string => {
		const typedRow = row as DashboardAbsenceRow;
		if (column.key === 'absenceDate') {
			return `<div class="space-y-1 text-sm font-semibold text-slate-900">
				<p><span class="text-slate-500">Du</span> <span class="ml-2">${formatHistoryDate(typedRow.absenceDate)}</span></p>
			</div>`;
		}
		if (column.key === 'type') {
			return `<span class="rounded-full px-3 py-1 text-xs font-semibold ${typePills[typedRow.type] || 'bg-slate-50 text-slate-600'}">
				${typedRow.type}
			</span>`;
		}
		if (column.key === 'courseName') {
			return `<p class="text-sm font-semibold text-slate-900">${typedRow.courseName || '—'}</p>`;
		}
		if (column.key === 'justificationStatus') {
			const statusClass = statusPills[typedRow.justificationStatus] || 'bg-slate-50 text-slate-600';
			return `<span class="text-xs font-semibold ${statusClass} rounded-full px-3 py-1">
				${typedRow.justificationStatus}
			</span>`;
		}
		return `<span>${value ?? '—'}</span>`;
	};
</script>

<svelte:window on:click={() => (isSemesterMenuOpen = false)} />

<section class="space-y-8">
	<header class="space-y-2">
		<div class="flex flex-col justify-between gap-3 md:flex-row md:items-center">
			<div>
				<h1 class="text-3xl font-semibold text-slate-900">Tableau de bord</h1>
				<p class="mt-1 text-base text-slate-500">Vue d'ensemble de vos absences et retards.</p>
			</div>
		</div>
	</header>

	<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
		<Card
			label="Absences ce semestre"
			value={String(stats.totalAbsences)}
			iconClass="fa-solid fa-user-minus"
			iconBg="bg-indigo-50 text-indigo-600"
			iconRing="ring-indigo-100"
		/>
		<Card
			label="Injustifiées"
			value={String(stats.unjustified)}
			iconClass="fa-solid fa-circle-exclamation"
			iconBg="bg-rose-50 text-rose-600"
			iconRing="ring-rose-100"
		/>
		<Card
			label="Justifiées"
			value={String(stats.justified)}
			iconClass="fa-solid fa-file-circle-check"
			iconBg="bg-emerald-50 text-emerald-600"
			iconRing="ring-emerald-100"
		/>
		<Card
			label="En attente"
			value={String(stats.pending)}
			iconClass="fa-solid fa-hourglass-end"
			iconBg="bg-amber-50 text-amber-600"
			iconRing="ring-amber-100"
		/>
	</div>

	<div class="space-y-4">
		<h2 class="text-base font-semibold text-slate-900">Alertes, rappels et DS à rattraper</h2>
		<div class="space-y-4">
			{#if isLoading}
				<p class="text-slate-500">Chargement...</p>
			{:else if error}
				<p class="text-red-600">Erreur : {error}</p>
			{:else if alerts.length === 0}
				<p class="text-slate-500">Aucune alerte</p>
			{:else}
				{#each alerts as alert}
					<div
						class={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
							alert.type === 'warning' ? 'border-amber-200 bg-amber-50' : 'border-sky-200 bg-sky-50'
						}`}
					>
						<div class="flex items-start gap-3">
							<div
								class={`rounded-full p-2 ${alert.type === 'warning' ? 'bg-amber-100 text-amber-700' : 'bg-sky-100 text-sky-700'}`}
							>
								{#if alert.type === 'warning'}
									<svg
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										stroke-width="1.5"
										class="h-5 w-5"
									>
										<path d="M12 9v4" />
										<path d="M12 17h.01" />
										<path
											d="M5.07 19H18.9a2 2 0 0 0 1.79-2.89L13.8 4.52a2 2 0 0 0-3.58 0L3.28 16.11A2 2 0 0 0 5.07 19Z"
										/>
									</svg>
								{:else}
									<svg
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										stroke-width="1.5"
										class="h-5 w-5"
									>
										<path
											d="M4 6h16M6 6v-.75A2.25 2.25 0 0 1 8.25 3h7.5A2.25 2.25 0 0 1 18 5.25V6m-4 6v6m-4-6v6M5 6h14v14H5z"
										/>
									</svg>
								{/if}
							</div>
							<div>
								<p class="text-sm font-semibold text-slate-900">{alert.title}</p>
								<p class="text-sm text-slate-600">{alert.description}</p>
							</div>
						</div>
						{#if alert.action}
							<button class="text-sm font-semibold text-sky-700 hover:text-sky-600"
								>→ {alert.action}</button
							>
						{/if}
					</div>
				{/each}
			{/if}
		</div>
	</div>

	<div class="lg:col-span-2">
		<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
			<div class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
				<div>
					<h2 class="text-lg font-semibold text-slate-900">Historique des absences</h2>
					<p class="text-sm text-slate-500">Suivez vos absences, retards et justificatifs.</p>
				</div>
				<div class="relative">
					<button
						type="button"
						class="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:border-slate-300"
						aria-haspopup="listbox"
						aria-expanded={isSemesterMenuOpen}
						on:click|stopPropagation={() => (isSemesterMenuOpen = !isSemesterMenuOpen)}
					>
						{selectedSemester}
						<svg
							class={`h-4 w-4 transition-transform ${isSemesterMenuOpen ? 'rotate-180' : ''}`}
							viewBox="0 0 20 20"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
						>
							<path d="m6 8 4 4 4-4" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</button>
					{#if isSemesterMenuOpen}
						<div
							class="absolute right-0 z-10 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1 text-sm shadow-lg"
						>
							{#each semesterOptions as option}
								<button
									type="button"
									class={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-medium ${
										option === selectedSemester
											? 'bg-slate-100 text-slate-900'
											: 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
									}`}
									on:click|stopPropagation={() => {
										selectedSemester = option;
										isSemesterMenuOpen = false;
									}}
								>
									{option}
									{#if option === selectedSemester}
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
			</div>
			<div class="relative">
				{#if noFormationMessage}
					<div class="rounded-full border border-amber-200 bg-amber-50 px-5 py-2 text-sm font-medium text-amber-700">
						{noFormationMessage}
					</div>
				{:else}
					<button
						type="button"
						class="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2 text-sm font-medium text-slate-700 shadow-sm hover:border-slate-300"
						aria-haspopup="listbox"
						aria-expanded={isSemesterMenuOpen}
						on:click|stopPropagation={() => (isSemesterMenuOpen = !isSemesterMenuOpen)}
					>
						{selectedSemester?.label || 'Sélectionner un semestre'}
						<svg
							class={`h-4 w-4 transition-transform ${isSemesterMenuOpen ? 'rotate-180' : ''}`}
							viewBox="0 0 20 20"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
						>
							<path d="m6 8 4 4 4-4" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</button>
					{#if isSemesterMenuOpen}
						<div class="absolute right-0 z-10 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1 text-sm shadow-lg">
							{#each semesterOptions as option}
								<button
									type="button"
									class={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-medium ${
										option.id === selectedSemester?.id
											? 'bg-slate-100 text-slate-900'
											: 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
									}`}
									on:click|stopPropagation={() => {
										selectedSemester = option;
										isSemesterMenuOpen = false;
									}}
								>
									{option.label}
									{#if option.id === selectedSemester?.id}
										<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" class="h-4 w-4 text-slate-900">
											<path d="m6 10 2 2 6-6" stroke-linecap="round" stroke-linejoin="round" />
										</svg>
									{/if}
								</button>
							{/each}
						</div>
					{/if}
				{/if}
			</div>
		</div>
		{#if isLoading}
			<div class="px-6 py-12 text-center">
				<p class="text-slate-500">Chargement...</p>
			</div>
		{:else if error}
			<div class="px-6 py-12 text-center">
				<p class="text-red-600">Erreur : {error}</p>
			</div>
		{:else}
			<Table 
				columns={absencesColumns} 
				rows={absencesHistory} 
				caption="Historique des absences"
				cellRenderer={cellRenderer}
			/>
		{/if}
		</div>
	</div>

	<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
		<div class="border-b border-slate-100 px-6 py-4">
			<h2 class="text-lg font-semibold text-slate-900">Notifications récentes</h2>
			<p class="text-sm text-slate-500">Restez informé de vos rappels et décisions.</p>
		</div>
		<ul class="divide-y divide-slate-100">
			{#each notifications as notification}
				<li class="flex gap-3 px-6 py-4">
					<span class={`mt-1 h-2.5 w-2.5 rounded-full ${notification.dotColor}`}></span>
					<div class="space-y-1">
						<p class="text-sm font-semibold text-slate-900">{notification.title}</p>
						<p class="text-sm text-slate-600">{notification.detail}</p>
						<p class="text-xs text-slate-400">{notification.timeAgo}</p>
					</div>
				</li>
			{/each}
		</ul>
	</div>
</section>
