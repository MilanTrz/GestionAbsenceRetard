<script lang="ts">
	// Fonction générique pour les boutons
	function handleClick(action: string) {
		console.log(`Je suis le bouton "${action}"`);
	}
</script>

<div class="space-y-4 rounded bg-white p-4 shadow">
	<h2 class="mb-2 font-semibold text-gray-800">Actions rapides</h2>

	<button
		class="w-full rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
		on:click={() => handleClick('Valider des justificatifs')}
	>
		Valider des justificatifs
	</button>

	<button
		class="w-full rounded bg-green-500 px-4 py-2 text-white hover:bg-green-600"
		on:click={() => handleClick('Ajouter une absence manuellement')}
	>
		Ajouter une absence manuellement
	</button>

	<button
		class="w-full rounded bg-orange-500 px-4 py-2 text-white hover:bg-orange-600"
		on:click={() => handleClick('Gérer les DS à rattraper')}
	>
		Gérer les DS à rattraper
	</button>

	<button
		class="w-full rounded bg-gray-700 px-4 py-2 text-white hover:bg-gray-800"
		on:click={() => handleClick('Rechercher un étudiant')}
	>
		Rechercher un étudiant
	</button>
</div>
