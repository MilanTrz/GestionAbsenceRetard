<script lang="ts">
	import { promotionStore } from '$lib/store/promotionStore';

	let selectedPromotion: string = '';
	let groupAttendanceData: { groupName: string; attendanceRate: number }[] = [];

	$: selectedPromotion = $promotionStore.promotionName;

	$: if (selectedPromotion) {
		getAttendanceByGroup();
	}
	/**
	 * Fetches attendance data for the selected promotion group and updates the component state with the retrieved data.
	 * @returns {Promise<void>} A promise that resolves when the attendance data has been successfully fetched and the component state has been updated.
	 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
	 */
	async function getAttendanceByGroup(): Promise<void> {
		try {
			const response = await fetch('/api/managers/attendance', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ promotionName: selectedPromotion })
			});
			const data = await response.json();
			groupAttendanceData = data.attendanceGroup ?? [];
		} catch (error) {
			console.error('Error fetching attendance by group:', error);
		}
	}
</script>

<div class="rounded-xl bg-white p-6 shadow">
	<p class="mb-4 font-semibold text-gray-700">Tableau de bord par groupe</p>
	<div class="space-y-2">
		{#each groupAttendanceData as group}
			<div class="flex items-center justify-between rounded-lg border bg-gray-50 px-3 py-2">
				<span class="font-medium text-gray-800">{group.groupName}</span>
				<span
					class="font-semibold {group.attendanceRate >= 90
						? 'text-green-600'
						: group.attendanceRate >= 70
							? 'text-yellow-500'
							: 'text-red-500'}">{group.attendanceRate}%</span
				>
			</div>
		{/each}
	</div>
</div>
