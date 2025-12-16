<script lang="ts">
    import { onMount } from 'svelte';

    let totalAbsence: number = 0;
    let totalRetard: number = 0;
    let totalIncident: number = 0;

    let formations: { name: string; incidents: number; progress: number }[] = [];

    async function getFormationsWithIncident(){
        try{
            const response = await fetch('/api/Formation/getAllIncident',{
                method: 'GET',
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await response.json();
            formations = data.formations ?? [];
        } catch (e) {
            console.error('getTotalRetard error', e);
        }
    }

    async function getTotalAbsence() {
        try {
            const response = await fetch('/api/Absence/absenceCount', {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await response.json();
            totalAbsence = data.totalAbsence ?? 0;
        } catch (e) {
            console.error('getTotalAbsence error', e);
        }
    }

    async function getTotalRetard() {
        try {
            const response = await fetch('/api/Retard/retardCount', {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await response.json();
            totalRetard = data.totalRetard ?? 0;
        } catch (e) {
            console.error('getTotalRetard error', e);
        }
    }

    onMount(() => {
        getTotalAbsence();
        getTotalRetard();
        getFormationsWithIncident();
    });

    $: totalIncident = totalAbsence + totalRetard;
    $: if (totalIncident > 0) {
        formations = formations.map((f) => ({
            ...f,
            progress: Math.min(100, Math.round((f.incidents / totalIncident) * 100))
        }));
    }
</script>

<section class="bg-white rounded-lg shadow-sm p-5">
    <div class="flex items-start justify-between mb-4">
        <h4 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <svg class="w-5 h-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7h18M3 12h18M3 17h18" />
            </svg>
            Statistiques Globales
        </h4>
        <button class="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded">2024-2025</button>
    </div>

    <div class="grid grid-cols-2 gap-4 mb-4">
        <div class="bg-gray-50 p-4 rounded-lg">
            <div class="text-2xl font-semibold text-gray-800">{totalRetard}</div>
            <div class="text-sm text-gray-500">Retards ce mois</div>
        </div>
        <div class="bg-gray-50 p-4 rounded-lg">
            <div class="text-2xl font-semibold text-gray-800">{totalAbsence}</div>
            <div class="text-sm text-gray-500">Absences ce mois</div>
        </div>
    </div>

    <div class="space-y-4">
        {#each formations as f}
            <div>
                <div class="flex items-center justify-between mb-2">
                    <div class="text-sm text-gray-700">{f.name}</div>
                    <div class="text-sm text-gray-500">{f.incidents} incidents</div>
                </div>
                <div class="w-full bg-gray-200 h-3 rounded overflow-hidden">
                    <div class="h-3 bg-gray-700 rounded" style="width: {f.progress}%"></div>
                </div>
            </div>
        {/each}
    </div>
</section>