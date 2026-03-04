<script lang="ts">
	import DropDown from '$lib/components/dropDown.svelte';
	import type { ResponsiblePromotionRow } from '$lib/models/responsiblePromotionRow';
	import { sessionStore } from '$lib/store/sessionStore';
	import { promotionStore } from '$lib/store/promotionStore';
	import { onMount } from 'svelte';

	let managerId = sessionStore.get()?.userId;
	let promotionsManager: ResponsiblePromotionRow[] = [];

	/**
	 * Fetches the list of promotions for the manager and updates the component state with the retrieved data.
	 * @return {Promise<void>} A promise that resolves when the promotions have been successfully fetched and the component state has been updated.
	 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
	 */
	async function getPromotionWithManagerId(): Promise<void> {
		const response = await fetch('/api/managers/promotions', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ managerId })
		});
		if (response.ok) {
			const data = await response.json();
			promotionsManager = data.promotionsResponsable;
		}
	}

	onMount(() => {
		getPromotionWithManagerId();
	});
</script>

<section class="min-h-screen bg-gray-50 p-6">
	<section class="mb-6">
		<p class="mb-2 font-semibold text-gray-700">Sélection de l'année</p>
		<div class="inline-block">
			<DropDown
				options={promotionsManager.map((promo) => promo.nom)}
				placeholder="Choisir une promotion"
				bind:selectedOption={$promotionStore.promotionName}
			/>
		</div>
	</section>

	<slot />
</section>
