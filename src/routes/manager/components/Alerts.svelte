<script lang="ts">
	import { promotionStore } from '$lib/store/promotionStore';

	let selectedPromotion: string = '';
	let dataAlert: {
		id: number;
		name: string;
		lastName: string;
		groupName: string;
		motif: string;
		typeAlert: string;
	}[] = [];

	let alertsPage: number = 1;
	let alertsPerPage: number = 3;

	$: selectedPromotion = $promotionStore.promotionName;

	$: paginatedAlerts = dataAlert.slice(
		(alertsPage - 1) * alertsPerPage,
		alertsPage * alertsPerPage
	);
	$: totalAlertsPages = Math.ceil(dataAlert.length / alertsPerPage);

	$: if (selectedPromotion) {
		getAlertsByGroup();
	}
	/**
	 * Fetches alerts for the selected promotion group and updates the component state with the retrieved data.
	 * @returns {Promise<void>} A promise that resolves when the alerts have been successfully fetched and the component state has been updated.
	 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
	 */
	async function getAlertsByGroup(): Promise<void> {
		try {
			const response = await fetch('/api/managers/alerts', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ promotionName: selectedPromotion })
			});
			const data = await response.json();
			dataAlert = data.alertsGroup ?? [];
			alertsPage = 1;

			promotionStore.setAlertsCount(dataAlert.length);
		} catch (error) {
			console.error('Error fetching alerts by group:', error);
		}
	}
	/**
	 * Sends a request to add a convocation for a specific user based on an alert.
	 * @param userId - The ID of the user for whom the convocation is being added.
	 * @returns {Promise<void>} A promise that resolves when the convocation has been successfully added.
	 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
	 */
	async function addConvocation(userId: number): Promise<void> {
		try {
			await fetch('/api/notifications/convocations', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					userId,
					reasonConvocation: 'Convocation automatique suite à une alerte',
					createdBy: 'Manager'
				})
			});
		} catch (error) {
			console.error('Error fetching alerts by group:', error);
		}
	}
</script>

<section class="mb-6">
	<p class="mb-4 font-semibold text-gray-700">Alertes sur un étudiant</p>
	<div class="space-y-3">
		{#each paginatedAlerts as alert (alert.id)}
			<div
				class="flex items-center justify-between rounded-lg border p-4 {alert.typeAlert ===
				'CONVOCATION'
					? 'border-red-200 bg-red-50'
					: 'border-yellow-200 bg-yellow-50'}"
			>
				<div>
					<p
						class="font-semibold {alert.typeAlert === 'CONVOCATION'
							? 'text-red-700'
							: 'text-yellow-700'}"
					>
						{alert.name}
						{alert.lastName} - {alert.groupName}
					</p>
					<p class="text-xs text-gray-600">Motif: {alert.motif}</p>
				</div>
				<button
					class="rounded px-4 py-2 font-bold text-white {alert.typeAlert === 'CONVOCATION'
						? 'bg-red-500 hover:bg-red-600'
						: 'bg-yellow-500 hover:bg-yellow-600'}"
					onclick={() => addConvocation(alert.id)}
				>
					{alert.typeAlert}
				</button>
			</div>
		{/each}
	</div>
	{#if totalAlertsPages > 1}
		<div class="mt-4 flex items-center justify-center gap-2">
			<button
				onclick={() => (alertsPage = Math.max(1, alertsPage - 1))}
				disabled={alertsPage === 1}
				class="rounded px-3 py-1 text-sm {alertsPage === 1
					? 'cursor-not-allowed bg-gray-200 text-gray-500'
					: 'bg-gray-300 hover:bg-gray-400'}"
			>
				Précédent
			</button>
			<span class="text-sm font-medium">Page {alertsPage} / {totalAlertsPages}</span>
			<button
				onclick={() => (alertsPage = Math.min(totalAlertsPages, alertsPage + 1))}
				disabled={alertsPage === totalAlertsPages}
				class="rounded px-3 py-1 text-sm {alertsPage === totalAlertsPages
					? 'cursor-not-allowed bg-gray-200 text-gray-500'
					: 'bg-gray-300 hover:bg-gray-400'}"
			>
				Suivant
			</button>
		</div>
	{/if}
</section>
