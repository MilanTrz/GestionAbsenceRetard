<script lang="ts">
	import { promotionStore } from '$lib/store/promotionStore';

	let selectedPromotion: string = '';
	let totalStudents: number = 0;
	let attendanceRate: number = 0;
	let activeAlerts: number = 0;
	let convocations: number = 0;

	$: selectedPromotion = $promotionStore.promotionName;
	$: activeAlerts = $promotionStore.alertsCount;
	/**
	 * Fetches overview data for the selected promotion group and updates the component state with the retrieved data.
	 * @returns {Promise<void>} A promise that resolves when the overview data has been successfully
	 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
	 */
	async function getOverviewDataForPromotion(): Promise<void> {
		if (!selectedPromotion) return;
		try {
			const response = await fetch('/api/managers/overview', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ promotionName: selectedPromotion })
			});
			if (!response.ok) throw new Error('Failed to fetch overview data');
			const data = await response.json();
			totalStudents = data.totalStudents ?? 0;
			attendanceRate = data.attendanceRate ?? 0;
			convocations = data.totalConvocations ?? 0;
		} catch (error) {
			console.error('Error fetching overview data:', error);
		}
	}

	$: if (selectedPromotion) {
		getOverviewDataForPromotion();
	}
</script>

<section class="mb-6">
	<div
		class="flex flex-col items-center gap-6 rounded-xl bg-white p-6 shadow md:flex-row md:items-stretch"
	>
		<div class="flex-1">
			<h4 class="mb-4 text-lg font-bold text-gray-800">
				Vue d'ensemble - <span class="text-primary-600">{selectedPromotion}</span>
			</h4>
			<div class="grid grid-cols-2 gap-4 md:grid-cols-4">
				<div class="flex flex-col items-center rounded-lg bg-gray-100 p-4">
					<p class="text-2xl font-bold text-gray-900">{totalStudents}</p>
					<p class="text-xs text-gray-500">Étudiants total</p>
				</div>
				<div class="flex flex-col items-center rounded-lg bg-gray-100 p-4">
					<p class="text-2xl font-bold text-green-600">{attendanceRate}%</p>
					<p class="text-xs text-gray-500">Taux d'assiduité</p>
				</div>
				<div class="flex flex-col items-center rounded-lg bg-gray-100 p-4">
					<p class="text-2xl font-bold text-orange-500">{activeAlerts}</p>
					<p class="text-xs text-gray-500">Alertes actives</p>
				</div>
				<div class="flex flex-col items-center rounded-lg bg-gray-100 p-4">
					<p class="text-2xl font-bold text-blue-500">{convocations}</p>
					<p class="text-xs text-gray-500">Convocations</p>
				</div>
			</div>
		</div>
	</div>
</section>
