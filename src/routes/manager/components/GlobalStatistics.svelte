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

	$: selectedPromotion = $promotionStore.promotionName;

	$: if (selectedPromotion) {
		getAllGlobalStatistics();
	}
	/**
	 * Fetches global statistics for the selected promotion group and updates the component state with the retrieved data.
	 * @return {Promise<void>} A promise that resolves when the global statistics have been successfully fetched and the component state has been updated.
	 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
	 */
	async function getAllGlobalStatistics(): Promise<void> {
		try {
			const response = await fetch('/api/managers/globalStatistics', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ promotionName: selectedPromotion })
			});
			const data = await response.json();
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
	/**
	 * Updates the attendance chart with the latest global statistics data, creating a doughnut chart that displays the total absences and latenesses for the selected promotion group.
	 * @returns {void} This function does not return a value. It updates the chart instance directly.
	 * @throws {Error} Throws an error if there is an issue with accessing the canvas element or if the chart instance cannot be created.
	 */
	function updateChart(): void {
		const canvas = document.getElementById('attendanceChart') as HTMLCanvasElement;
		if (!canvas) return;

		if (chartInstance) {
			chartInstance.destroy();
		}

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const totalAbsences = globalStatistics.totalAbsences ?? 0;
		const totalLatenesses = globalStatistics.totalLatenesses ?? 0;

		chartInstance = new Chart(ctx, {
			type: 'doughnut',
			data: {
				labels: ['Absences', 'Retards'],
				datasets: [
					{
						label: 'Incidents',
						data: [totalAbsences, totalLatenesses],
						backgroundColor: ['#ef4444', '#f97316'],
						borderColor: ['#dc2626', '#ea580c'],
						borderWidth: 2
					}
				]
			},
			options: {
				responsive: true,
				maintainAspectRatio: true,
				plugins: {
					legend: {
						display: false
					},
					tooltip: {
						callbacks: {
							label: function (context) {
								const label = context.label || '';
								const value = context.parsed || 0;
								return label + ': ' + value;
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
	<div class="mt-4 grid w-full grid-cols-2 gap-4 text-center">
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
