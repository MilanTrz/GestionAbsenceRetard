<script lang="ts">
  // Type pour les absences récentes
  export type RecentAbsence = {
    id: string;
    studentName: string;
    date: string;
    module: string;
    justificatif: string;
    statut: 'Urgence' | 'À vérifier' | 'OK';
    action: 'Valider' | 'Archiver';
  };

  // Liste des absences injectée depuis la page parent ou fetch API
  export let absences: RecentAbsence[] = [];

  // Couleurs pour les statuts
  const statutColors = {
    'Urgence': 'red',
    'À vérifier': 'yellow',
    'OK': 'green'
  };

  // Action clic
  function handleAction(absence: RecentAbsence) {
    console.log(absence.action, 'pour', absence.studentName);
    // Ici tu peux appeler ton API pour valider ou archiver
  }
</script>

<div class="bg-white p-4 rounded shadow">
  <h2 class="text-gray-800 font-semibold mb-4">Absences récentes à traiter</h2>

  <table class="w-full text-left border-collapse">
    <thead class="border-b border-gray-300">
      <tr class="text-gray-600">
        <th class="p-2">Étudiant</th>
        <th class="p-2">Date</th>
        <th class="p-2">Module</th>
        <th class="p-2">Justificatif</th>
        <th class="p-2">Statut</th>
        <th class="p-2">Action</th>
      </tr>
    </thead>
    <tbody>
      {#each absences as a, i}
        <tr class="{i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}">
          <td class="p-2">{a.studentName}</td>
          <td class="p-2">{a.date}</td>
          <td class="p-2">{a.module}</td>
          <td class="p-2">{a.justificatif}</td>
          <td class="p-2 flex items-center space-x-2">
            <span
              class="w-3 h-3 rounded-full"
              style="background-color: {statutColors[a.statut]}"
            ></span>
            <span>{a.statut}</span>
          </td>
          <td class="p-2">
            <button
              class="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
              on:click={() => handleAction(a)}
            >
              {a.action}
            </button>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
