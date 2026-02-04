<script lang="ts">
	import { promotionStore } from '$lib/store/promotionStore';
	import Chart from 'chart.js/auto';

	let selectedPromotion: string = '';
	let chartInstance: Chart | null = null;
	let globalStatistics: {
		totalAbsences?: number;
		totalLatenesses?: number;
		attendanceRate?: number;
	} = {
		totalAbsences: 0,
		totalLatenesses: 0,
		attendanceRate: 0
	};

	$: selectedPromotion = $promotionStore;

	$: if (selectedPromotion) {
		getAllGlobalStatistics();
	}

	async function getAllGlobalStatistics() {
		try {
			const response = await fetch('/api/managers/globalStatistics', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ promotionName: selectedPromotion })
			});
			const data = await response.json();
			console.log('Global statistics data:', data);
			globalStatistics = {
				totalAbsences: Number(data.totalAbsences) || 0,
				totalLatenesses: Number(data.totalLatenesses) || 0,
				attendanceRate: Number(data.attendanceRate) || 0
			};
			updateChart();
		} catch (error) {
			console.error('Error fetching global statistics:', error);
		}
	}

	function updateChart() {
		const canvas = document.getElementById('attendanceChart') as HTMLCanvasElement;
		if (!canvas) return;

		if (chartInstance) {
			chartInstance.destroy();
		}

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const attendancePercentage = globalStatistics.attendanceRate ?? 0;
		const absencePercentage = 100 - attendancePercentage;
		const totalAbsences = globalStatistics.totalAbsences ?? 0;
		const totalLatenesses = globalStatistics.totalLatenesses ?? 0;

		let absenceOnlyPercentage = absencePercentage;
		let latenessPercentage = 0;

		if (totalAbsences > 0 || totalLatenesses > 0) {
			const total = totalAbsences + totalLatenesses;
			absenceOnlyPercentage = (totalAbsences / total) * absencePercentage;
			latenessPercentage = (totalLatenesses / total) * absencePercentage;
		}

		chartInstance = new Chart(ctx, {
			type: 'doughnut',
			data: {
				labels: ['Présences', 'Absences', 'Retards'],
				datasets: [
					{
						label: 'Assiduité',
						data: [attendancePercentage, absenceOnlyPercentage, latenessPercentage],
						backgroundColor: ['#10b981', '#ef4444', '#f97316'],
						borderColor: ['#059669', '#dc2626', '#ea580c'],
						borderWidth: 2
					}
				]
			},
			options: {
				responsive: true,
				maintainAspectRatio: true,
				plugins: {
					legend: {
						position: 'bottom'
					},
					tooltip: {
						callbacks: {
							label: function (context) {
								const label = context.label || '';
								const value = context.parsed || 0;
								return label + ': ' + value.toFixed(2) + '%';
							}
						}
					}
				}
			}
		});
	}
</script>

<div class="flex flex-col items-center justify-center rounded-xl bg-white p-6 shadow">
	<p class="mb-4 font-semibold text-gray-700">Statistiques globales</p>
	<div class="mb-4 flex w-full items-center justify-center">
		<canvas id="attendanceChart" class="max-h-64"></canvas>
	</div>
	<div class="mt-4 grid w-full grid-cols-3 gap-4 text-center">
		<div class="rounded-lg bg-green-50 p-3">
			<p class="text-sm font-medium text-gray-600">Taux d'assiduité</p>
			<p class="text-2xl font-bold text-green-600">
				{globalStatistics.attendanceRate?.toFixed(2) ?? 0}%
			</p>
		</div>
		<div class="rounded-lg bg-red-50 p-3">
			<p class="text-sm font-medium text-gray-600">Absences</p>
			<p class="text-2xl font-bold text-red-600">{globalStatistics.totalAbsences ?? 0}</p>
		</div>
		<div class="rounded-lg bg-orange-50 p-3">
			<p class="text-sm font-medium text-gray-600">Retards</p>
			<p class="text-2xl font-bold text-orange-600">{globalStatistics.totalLatenesses ?? 0}</p>
		</div>
	</div>
</div>
