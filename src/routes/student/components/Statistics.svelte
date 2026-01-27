<script lang="ts">
	import Card from '$lib/components/Card.svelte';
	import { statusPills, typePills, formatDateTime } from '$lib/utils/ui-constants';

	// Top cards data (mock values to match the design)
	const topStats = [
		{
			label: 'Taux de présence',
			value: '87%',
			iconClass: 'fa-solid fa-check',
			iconBg: 'bg-emerald-50 text-emerald-600',
			iconRing: 'ring-emerald-100'
		},
		{
			label: 'Absences totales',
			value: '8',
			iconClass: 'fa-solid fa-xmark',
			iconBg: 'bg-rose-50 text-rose-600',
			iconRing: 'ring-rose-100'
		},
		{
			label: 'Retards ce mois',
			value: '5',
			iconClass: 'fa-solid fa-clock',
			iconBg: 'bg-amber-50 text-amber-600',
			iconRing: 'ring-amber-100'
		},
		{
			label: 'Cours suivis',
			value: '45',
			iconClass: 'fa-solid fa-book',
			iconBg: 'bg-indigo-50 text-indigo-600',
			iconRing: 'ring-indigo-100'
		}
	];

	// Recent absences list
	type RecentItem = {
		id: string;
		subject: string;
		start: string;
		info: string; // e.g., status or note tag
		infoClass: string;
		dotClass: string; // indicator color
	};

	const recentAbsences: RecentItem[] = [
		{
			id: 'a1',
			subject: 'Mathématiques',
			start: '2025-01-15T08:00:00Z',
			info: 'Non justifiée',
			infoClass: 'bg-rose-50 text-rose-600',
			dotClass: 'bg-rose-500'
		},
		{
			id: 'a2',
			subject: 'Communication',
			start: '2025-01-12T10:00:00Z',
			info: 'Justifiée',
			infoClass: 'bg-emerald-50 text-emerald-600',
			dotClass: 'bg-emerald-500'
		},
		{
			id: 'a3',
			subject: 'Anglais',
			start: '2025-01-10T14:00:00Z',
			info: 'Retard 15min',
			infoClass: 'bg-amber-50 text-amber-700',
			dotClass: 'bg-amber-500'
		}
	];

	// Per-subject stats
	type SubjectStat = { subject: string; percent: number; summary: string; iconBg: string };
	const subjectStats: SubjectStat[] = [
		{
			subject: 'Mathématiques',
			percent: 85,
			summary: '3 absences',
			iconBg: 'bg-blue-100 text-blue-600'
		},
		{
			subject: 'Communication',
			percent: 92,
			summary: '1 absence',
			iconBg: 'bg-purple-100 text-purple-600'
		},
		{ subject: 'Anglais', percent: 88, summary: '2 retards', iconBg: 'bg-green-100 text-green-600' }
	];
</script>

<section class="space-y-8">
	<header class="space-y-2">
		<div>
			<h1 class="text-3xl font-semibold text-slate-900">Mes Statistiques</h1>
			<p class="text-base text-slate-500">Aperçu de vos absences et retards</p>
		</div>
	</header>

	<!-- Top cards -->
	<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
		{#each topStats as stat}
			<Card
				label={stat.label}
				value={stat.value}
				iconClass={stat.iconClass}
				iconBg={stat.iconBg}
				iconRing={stat.iconRing}
			/>
		{/each}
	</div>

	<!-- Charts row -->
	<div class="grid gap-6 lg:grid-cols-2">
		<!-- Evolution mensuelle -->
		<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
			<div class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
				<h2 class="text-sm font-semibold text-slate-700">Évolution mensuelle</h2>
				<span class="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">2025</span>
			</div>
			<div class="px-6 py-6">
				<div
					class="flex h-48 items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-linear-to-br from-slate-50 to-slate-100 text-slate-500"
				>
					<div class="text-center">
						<i class="fa-solid fa-chart-area text-xl"></i>
						<p class="mt-2 text-sm">Graphique des présences par mois</p>
						<p class="text-xs">Données disponibles prochainement</p>
					</div>
				</div>
			</div>
		</div>

		<!-- Répartition par matière -->
		<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
			<div class="border-b border-slate-100 px-6 py-4">
				<h2 class="text-sm font-semibold text-slate-700">Répartition par matière</h2>
			</div>
			<div class="px-6 py-6">
				<div
					class="flex h-48 items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-linear-to-br from-slate-50 to-slate-100 text-slate-500"
				>
					<div class="text-center">
						<i class="fa-solid fa-chart-pie text-xl"></i>
						<p class="mt-2 text-sm">Graphique circulaire des absences</p>
						<p class="text-xs">Par matière et par période</p>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- Bottom row -->
	<div class="grid gap-6 lg:grid-cols-2">
		<!-- Absences récentes -->
		<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
			<div class="border-b border-slate-100 px-6 py-4">
				<h2 class="text-sm font-semibold text-slate-700">Absences récentes</h2>
			</div>
			<div class="px-6 py-4">
				<div class="space-y-3">
					{#each recentAbsences as r}
						<div
							class="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4"
						>
							<div class="flex items-center gap-3">
								<span class={`h-2 w-2 rounded-full ${r.dotClass}`}></span>
								<div>
									<p class="text-sm font-medium text-slate-700">{r.subject}</p>
									<p class="text-xs text-slate-500">{formatDateTime(r.start)}</p>
								</div>
							</div>
							<span class={`rounded-full px-2 py-1 text-xs font-semibold ${r.infoClass}`}
								>{r.info}</span
							>
						</div>
					{/each}
				</div>
			</div>
		</div>

		<!-- Statistiques par matière -->
		<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
			<div class="border-b border-slate-100 px-6 py-4">
				<h2 class="text-sm font-semibold text-slate-700">Statistiques par matière</h2>
			</div>
			<div class="px-6 py-4">
				<div class="space-y-4">
					{#each subjectStats as s}
						<div class="space-y-2">
							<div class="flex items-center justify-between">
								<div class="flex items-center gap-2">
									<span class={`flex h-6 w-6 items-center justify-center rounded-md ${s.iconBg}`}>
										<i class="fa-solid fa-book text-xs"></i>
									</span>
									<span class="text-sm text-slate-700">{s.subject}</span>
								</div>
								<div class="text-right">
									<p class="text-sm font-semibold text-slate-700">{s.percent}%</p>
									<p class="text-xs text-slate-500">{s.summary}</p>
								</div>
							</div>
							<div class="h-2 w-full rounded-full bg-slate-100">
								<div class="h-2 rounded-full bg-slate-900" style={`width: ${s.percent}%`}></div>
							</div>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</div>
</section>
