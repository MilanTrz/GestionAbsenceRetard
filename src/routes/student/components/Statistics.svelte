<script lang="ts">
	import { onMount } from 'svelte';
	import Card from '$lib/components/Card.svelte';
	import { formatDateTime } from '$lib/utils/ui-constants';
	import { summarizeCourses } from '$lib/utils/course-format';
	import { sessionStore } from '$lib/store/sessionStore';
	import { Chart, registerables } from 'chart.js';

	Chart.register(...registerables);

	const session = sessionStore.get();
	const studentId = session?.userId || 1;

	let topStats = [
		{ label: 'Taux de présence', value: '0%', iconClass: 'fa-solid fa-check', iconBg: 'bg-emerald-50 text-emerald-600', iconRing: 'ring-emerald-100' },
		{ label: 'Absences totales', value: '0', iconClass: 'fa-solid fa-xmark', iconBg: 'bg-rose-50 text-rose-600', iconRing: 'ring-rose-100' },
		{ label: 'Retards ce mois', value: '0', iconClass: 'fa-solid fa-clock', iconBg: 'bg-amber-50 text-amber-600', iconRing: 'ring-amber-100' },
		{ label: 'Cours suivis', value: '0', iconClass: 'fa-solid fa-book', iconBg: 'bg-indigo-50 text-indigo-600', iconRing: 'ring-indigo-100' }
	];

	type RecentItem = {
		id: string;
		start: string;
		end: string | null;
		courseLabels: string[];
		extraTypeCount: number;
		extraCourseCount: number;
		info: string;
		infoClass: string;
		dotClass: string;
	};

	let recentAbsences: RecentItem[] = [];
	let isLoading = true;
	let error: string | null = null;

	type SubjectStat = { courseName: string; percent: number; summary: string };
	let subjectStats: SubjectStat[] = [];

	type MonthlyData = { month: string; attendancePercent: number };
	let monthlyEvolution: MonthlyData[] = [];

	// Chart references
	let monthlyChartContainer: HTMLDivElement;
	let subjectChartContainer: HTMLDivElement;
	let monthlyChart: Chart | null = null;
	let subjectChart: Chart | null = null;

	const fetchStatistics = async () => {
		try {
			isLoading = true;
			error = null;
			const response = await fetch(`/student/api/statistics?studentId=${studentId}`);
			if (!response.ok) throw new Error('Failed to fetch statistics');
			const data = await response.json();

			// Map recent absences to display format
			recentAbsences = (data.recentAbsences || []).map((absence: any) => {
				let infoClass = 'bg-slate-50 text-slate-600';
				let dotClass = 'bg-slate-500';

				if (absence.status === 'Justifiée') {
					infoClass = 'bg-emerald-50 text-emerald-600';
					dotClass = 'bg-emerald-500';
				} else if (absence.status === 'Injustifiée') {
					infoClass = 'bg-rose-50 text-rose-600';
					dotClass = 'bg-rose-500';
				} else if (absence.status === 'En attente') {
					infoClass = 'bg-amber-50 text-amber-700';
					dotClass = 'bg-amber-500';
				}

				const summary = summarizeCourses(absence.courses || [], {
					fallbackName: 'Pas de cours',
					maxVisible: 2,
					includeCounts: false
				});
				return {
					id: String(absence.id),
					start: absence.absenceDate,
					end: absence.absenceEndDate,
					courseLabels: summary.labels,
					extraTypeCount: summary.extraTypeCount,
					extraCourseCount: summary.extraCourseCount,
					info: absence.status,
					infoClass,
					dotClass
				};
			});

			subjectStats = data.subjectStats || [];
			monthlyEvolution = data.monthlyEvolution || [];

			// Redraw charts after data loads
			setTimeout(() => {
				initCharts();
			}, 100);
		} catch (err) {
			error = err instanceof Error ? err.message : 'Unknown error';
			console.error('Error fetching statistics:', err);
		} finally {
			isLoading = false;
		}
	};

	const fetchCardStats = async () => {
		try {
			const params = new URLSearchParams({
				studentId: studentId.toString(),
				scope: 'academicYear'
			});
			const response = await fetch(`/api/students/attendance-rate?${params.toString()}`);
			if (!response.ok) throw new Error('Failed to fetch card stats');
			const data = await response.json();
			topStats = [
				{ label: 'Taux de présence', value: data.attendanceRateFormatted || '0%', iconClass: 'fa-solid fa-check', iconBg: 'bg-emerald-50 text-emerald-600', iconRing: 'ring-emerald-100' },
				{ label: 'Absences totales', value: String(data.totalAbsences || 0), iconClass: 'fa-solid fa-xmark', iconBg: 'bg-rose-50 text-rose-600', iconRing: 'ring-rose-100' },
				{ label: 'Retards ce mois', value: String(data.totalRetards || 0), iconClass: 'fa-solid fa-clock', iconBg: 'bg-amber-50 text-amber-600', iconRing: 'ring-amber-100' },
				{ label: 'Cours suivis', value: String(data.totalCourses || 0), iconClass: 'fa-solid fa-book', iconBg: 'bg-indigo-50 text-indigo-600', iconRing: 'ring-indigo-100' }
			];
		} catch (err) {
			console.error('Error fetching card stats:', err);
		}
	};

	const initCharts = () => {
		if (monthlyChartContainer && monthlyEvolution.length > 0) {
			initMonthlyChart();
		}
		if (subjectChartContainer && subjectStats.length > 0) {
			initSubjectChart();
		}
	};

	const initMonthlyChart = () => {
		if (monthlyChart) {
			monthlyChart.destroy();
		}

		const canvas = document.createElement('canvas');
		monthlyChartContainer.innerHTML = '';
		monthlyChartContainer.appendChild(canvas);

		monthlyChart = new Chart(canvas, {
			type: 'line',
			data: {
				labels: monthlyEvolution.map((m) => m.month),
				datasets: [
					{
						label: 'Taux de présence (%)',
						data: monthlyEvolution.map((m) => m.attendancePercent),
						borderColor: '#0f172a',
						backgroundColor: 'rgba(15, 23, 42, 0.05)',
						borderWidth: 2,
						fill: true,
						tension: 0.4,
						pointRadius: 5,
						pointBackgroundColor: '#0f172a',
						pointBorderColor: '#fff',
						pointBorderWidth: 2,
						pointHoverRadius: 7
					}
				]
			},
			options: {
				responsive: true,
				maintainAspectRatio: true,
				plugins: {
					legend: {
						display: true,
						labels: {
							usePointStyle: true,
							padding: 15,
							font: {
								size: 12,
								weight: 500
							},
							color: '#64748b'
						}
					},
					tooltip: {
						backgroundColor: '#1e293b',
						padding: 12,
						titleFont: { size: 13 },
						bodyFont: { size: 12 }
					}
				},
				scales: {
					y: {
						beginAtZero: true,
						max: 100,
						ticks: {
							callback: function (value) {
								return value + '%';
							},
							color: '#94a3b8',
							font: {
								size: 11
							},
							padding: 10
						},
						grid: {
							color: '#e2e8f0'
						}
					},
					x: {
						grid: {
							display: false
						},
						ticks: {
							color: '#94a3b8',
							font: {
								size: 11
							}
						}
					}
				}
			}
		});
	};

	const initSubjectChart = () => {
		if (subjectChart) {
			subjectChart.destroy();
		}

		const canvas = document.createElement('canvas');
		subjectChartContainer.innerHTML = '';
		subjectChartContainer.appendChild(canvas);

		const colors = [
			'#3b82f6',
			'#ef4444',
			'#10b981',
			'#f59e0b',
			'#8b5cf6',
			'#ec4899',
			'#14b8a6',
			'#f97316'
		];

		subjectChart = new Chart(canvas, {
			type: 'doughnut',
			data: {
				labels: subjectStats.map((s) => s.courseName),
				datasets: [
					{
						data: subjectStats.map((s) => s.percent),
						backgroundColor: colors.slice(0, subjectStats.length),
						borderColor: '#fff',
						borderWidth: 2
					}
				]
			},
			options: {
				responsive: true,
				maintainAspectRatio: false,
				plugins: {
					legend: {
						position: 'right',
						labels: {
							usePointStyle: true,
							padding: 15,
							font: {
								size: 12,
								weight: 500
							},
							color: '#64748b'
						}
					},
					tooltip: {
						backgroundColor: '#1e293b',
						padding: 12,
						callbacks: {
							label: function (context) {
								return context.label + ': ' + context.parsed + '%';
							}
						}
					}
				}
			}
		});
	};

	onMount(async () => {
		await Promise.all([fetchStatistics(), fetchCardStats()]);
	});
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
			<Card label={stat.label} value={stat.value} iconClass={stat.iconClass} iconBg={stat.iconBg} iconRing={stat.iconRing} />
		{/each}
	</div>

	<!-- Charts row -->
	<div class="grid gap-6 lg:grid-cols-2">
		<!-- Evolution mensuelle -->
		<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
			<div class="flex items-center justify-between border-b border-slate-100 px-6 py-4">
				<h2 class="text-sm font-semibold text-slate-700">Évolution mensuelle</h2>
				<span class="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">12 mois</span>
			</div>
			<div class="px-6 py-6">
				{#if isLoading}
					<div class="flex h-64 items-center justify-center text-slate-500">
						<p>Chargement...</p>
					</div>
				{:else if monthlyEvolution.length === 0}
					<div class="flex h-64 items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-linear-to-br from-slate-50 to-slate-100 text-slate-500">
						<div class="text-center">
							<i class="fa-solid fa-chart-area text-xl"></i>
							<p class="mt-2 text-sm">Aucune donnée disponible</p>
						</div>
					</div>
				{:else}
					<div class="h-64" bind:this={monthlyChartContainer}></div>
				{/if}
			</div>
		</div>

		<!-- Répartition par matière -->
		<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
			<div class="border-b border-slate-100 px-6 py-4">
				<h2 class="text-sm font-semibold text-slate-700">Répartition par matière</h2>
			</div>
			<div class="px-6 py-6">
				{#if isLoading}
					<div class="flex h-64 items-center justify-center text-slate-500">
						<p>Chargement...</p>
					</div>
				{:else if subjectStats.length === 0}
					<div class="flex h-64 items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-linear-to-br from-slate-50 to-slate-100 text-slate-500">
						<div class="text-center">
							<i class="fa-solid fa-chart-pie text-xl"></i>
							<p class="mt-2 text-sm">Aucune donnée disponible</p>
						</div>
					</div>
				{:else}
					<div class="h-64" bind:this={subjectChartContainer}></div>
				{/if}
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
				{#if isLoading}
					<div class="text-center text-slate-500 py-8">Chargement...</div>
				{:else if recentAbsences.length === 0}
					<div class="text-center text-slate-500 py-8">Aucune absence récente</div>
				{:else}
					<div class="space-y-4">
						{#each recentAbsences as r}
							<div class="rounded-xl border border-slate-200 bg-white p-4">
								<div class="flex items-start justify-between gap-3 mb-3">
									<div class="flex items-start gap-3 flex-1">
										<span class={`h-3 w-3 rounded-full flex-shrink-0 mt-1.5 ${r.dotClass}`}></span>
										<div class="flex-1 min-w-0">
											<div class="flex items-center justify-between gap-2 mb-1">
												<p class="text-xs text-slate-500 font-medium">
													{#if r.end && r.end !== r.start}
														Du {formatDateTime(r.start)} au {formatDateTime(r.end)}
													{:else}
														{formatDateTime(r.start)}
													{/if}
												</p>
												<span class={`rounded-full px-2 py-1 text-xs font-semibold flex-shrink-0 ${r.infoClass}`}>{r.info}</span>
											</div>
											<div class="flex flex-wrap gap-1">
												{#each r.courseLabels as label}
													<span class="inline-block bg-slate-100 text-slate-700 text-xs px-2 py-1 rounded-md">
														{label}
													</span>
												{/each}
												{#if r.extraTypeCount > 0}
													<span class="inline-block bg-slate-100 text-slate-700 text-xs px-2 py-1 rounded-md font-medium">
														+{r.extraTypeCount} ({r.extraCourseCount})
													</span>
												{/if}
											</div>
										</div>
									</div>
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		</div>

		<!-- Statistiques par matière -->
		<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
			<div class="border-b border-slate-100 px-6 py-4">
				<h2 class="text-sm font-semibold text-slate-700">Statistiques par matière</h2>
			</div>
			<div class="px-6 py-4">
				{#if isLoading}
					<div class="text-center text-slate-500 py-8">Chargement...</div>
				{:else if subjectStats.length === 0}
					<div class="text-center text-slate-500 py-8">Aucune donnée</div>
				{:else}
					<div class="space-y-4">
						{#each subjectStats as s}
							<div class="space-y-2">
								<div class="flex items-center justify-between">
									<div class="flex items-center gap-2">
										<span class="flex h-6 w-6 items-center justify-center rounded-md bg-blue-100 text-blue-600">
											<i class="fa-solid fa-book text-xs"></i>
										</span>
										<span class="text-sm text-slate-700">{s.courseName}</span>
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
				{/if}
			</div>
		</div>
	</div>
</section>