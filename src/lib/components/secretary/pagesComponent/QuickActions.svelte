<script lang="ts">
  // Fonction générique pour les boutons
  function handleClick(action: string) {
    console.log(`Je suis le bouton "${action}"`);
  }
</script>

<div class="bg-white p-4 rounded shadow space-y-4">
  <h2 class="text-gray-800 font-semibold mb-2">Actions rapides</h2>

  <button
    class="w-full bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
    on:click={() => handleClick('Valider des justificatifs')}
  >
    Valider des justificatifs
  </button>

  <button
    class="w-full bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
    on:click={() => handleClick('Ajouter une absence manuellement')}
  >
    Ajouter une absence manuellement
  </button>

  <button
    class="w-full bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
    on:click={() => handleClick('Gérer les DS à rattraper')}
  >
    Gérer les DS à rattraper
  </button>

  <button
    class="w-full bg-gray-700 text-white px-4 py-2 rounded hover:bg-gray-800"
    on:click={() => handleClick('Rechercher un étudiant')}
  >
    Rechercher un étudiant
  </button>
</div>
