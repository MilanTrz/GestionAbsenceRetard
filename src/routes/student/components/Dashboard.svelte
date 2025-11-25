<script lang="ts">
	import Card from '$lib/components/Card.svelte';

	type AlertBanner = {
		type: 'warning' | 'info';
		title: string;
		description: string;
		action?: string;
	};

	type AbsenceRow = {
		date: string;
		type: 'Absence' | 'Retard';
		course: string;
		status: 'En attente' | 'Validé' | 'Justifiée';
		justification: string;
	};

	type Notification = {
		title: string;
		detail: string;
		timeAgo: string;
		dotColor: string;
	};

	const semesterOptions = ['Semestre 1 - 2024/2025', 'Semestre 2 - 2024/2025'];
	let selectedSemester = semesterOptions[0];
	let isSemesterMenuOpen = false;

	const alerts: AlertBanner[] = [
		{
			type: 'warning',
			title: "Seuil d'absences dépassé",
			description: "Vous avez dépassé 15% d'absences pour ce semestre"
		},
		{
			type: 'info',
			title: 'Justificatif en attente',
			description: 'Absence du 15/01/2025 nécessite un justificatif',
			action: 'la justifier'
		}
	];

	const absencesHistory: AbsenceRow[] = [
		{
			date: '15/01/2025',
			type: 'Absence',
			course: 'Mathématiques',
			status: 'En attente',
			justification: 'Non fourni'
		},
		{
			date: '12/01/2025',
			type: 'Retard',
			course: 'Communication',
			status: 'Validé',
			justification: 'Non fourni'
		},
		{
			date: '08/01/2025',
			type: 'Absence',
			course: 'Anglais',
			status: 'Justifiée',
			justification: 'Certificat médical'
		}
	];

	const notifications: Notification[] = [
		{
			title: 'Rappel : Cours de Mathématiques demain à 8h00',
			detail: 'Salle B204',
			timeAgo: 'il y a 2 heures',
			dotColor: 'bg-sky-400'
		},
		{
			title: "Justificatif requis pour l'absence du 15/01/2025",
			detail: 'Cliquez pour déposer le document',
			timeAgo: 'il y a 1 jour',
			dotColor: 'bg-amber-400'
		},
		{
			title: "Justificatif accepté pour l'absence du 08/01/2025",
			detail: 'Certificat validé par le secrétariat',
			timeAgo: 'il y a 3 jours',
			dotColor: 'bg-emerald-400'
		}
	];

	const typePills: Record<AbsenceRow['type'], string> = {
		Absence: 'bg-rose-50 text-rose-600',
		Retard: 'bg-amber-50 text-amber-700'
	};

	const statusPills: Record<AbsenceRow['status'], string> = {
		'En attente': 'bg-amber-50 text-amber-700',
		Validé: 'bg-emerald-50 text-emerald-600',
		Justifiée: 'bg-emerald-50 text-emerald-600'
	};
</script>

<svelte:window on:click={() => (isSemesterMenuOpen = false)} />

<section class="space-y-8">
	<header class="space-y-2">
		<div class="flex flex-col justify-between gap-3 md:flex-row md:items-center">
			<div>
				<h1 class="text-3xl font-semibold text-slate-900">
					Tableau de bord
				</h1>
				<p class="mt-1 text-base text-slate-500">
					Vue d'ensemble de vos absences et retards.
				</p>
			</div>
		</div>
	</header>

	<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
		<Card
			label="Absences ce semestre"
			value="3"
			comparison="+1 vs semestre dernier"
			iconClass="fa-solid fa-user-minus"
			iconBg="bg-indigo-50 text-indigo-600"
			iconRing="ring-indigo-100"
		/>
		<Card
			label="Retards ce mois"
			value="5"
			comparison="-2 vs semestre dernier"
			iconClass="fa-solid fa-clock"
			iconBg="bg-sky-50 text-sky-600"
			iconRing="ring-sky-100"
		/>
		<Card
			label="Taux de présence"
			value="87%"
			comparison="+3% vs semestre dernier"
			detail="109/125 heures"
			progress={87}
			iconClass="fa-solid fa-user-check"
			iconBg="bg-emerald-50 text-emerald-600"
			iconRing="ring-emerald-100"
		/>
		<Card
			label="Alertes actives"
			value="2"
			comparison="Seuil critique atteint"
			iconClass="fa-solid fa-bell"
			iconBg="bg-amber-50 text-amber-600"
			iconRing="ring-amber-100"
		/>
	</div>

	<div class="space-y-4">
		<h2 class="text-base font-semibold text-slate-900">Alertes, rappels et DS à rattraper</h2>
		<div class="space-y-4">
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
						class="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:border-slate-300"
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
						<div class="absolute right-0 z-10 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1 text-sm shadow-lg">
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
										<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" class="h-4 w-4 text-slate-900">
											<path d="m6 10 2 2 6-6" stroke-linecap="round" stroke-linejoin="round" />
										</svg>
									{/if}
								</button>
							{/each}
						</div>
					{/if}
				</div>
			</div>
			<div class="overflow-x-auto">
				<table class="w-full border-separate border-spacing-0">
					<thead>
						<tr class="text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
							<th class="px-6 py-3">Date</th>
							<th class="px-6 py-3">Type</th>
							<th class="px-6 py-3">Cours</th>
							<th class="px-6 py-3">Statut</th>
							<th class="px-6 py-3">Justificatif</th>
						</tr>
					</thead>
					<tbody>
						{#each absencesHistory as row, index}
							<tr
								class={`${index % 2 === 0 ? 'bg-slate-50/60' : 'bg-white'} text-sm text-slate-700`}
							>
								<td class="px-6 py-4 font-medium text-slate-900">{row.date}</td>
								<td class="px-6 py-4">
									<span
										class={`rounded-full px-3 py-1 text-xs font-semibold ${typePills[row.type]}`}
									>
										{row.type}
									</span>
								</td>
								<td class="px-6 py-4">{row.course}</td>
								<td class="px-6 py-4">
									<span
										class={`rounded-full px-3 py-1 text-xs font-semibold ${statusPills[row.status]}`}
									>
										{row.status}
									</span>
								</td>
								<td class="px-6 py-4 text-slate-500">{row.justification}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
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
