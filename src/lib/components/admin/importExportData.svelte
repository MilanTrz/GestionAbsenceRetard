<script lang="ts">
    import DropDown from "../dropDown.svelte";
    import { onMount } from "svelte";
    let groupList: string[] = [];
    let selectedGroup: string = '';
    let file: File | null = null;
    let fileInputEl: HTMLInputElement | null = null;
    let selectedSection: 'users' | 'absences' = 'users';
    let exportFormat: 'pdf' | 'csv' = 'csv';
    let startDate: string = '';
    let endDate: string = '';

    function onFileChange(e: Event) {
        const target = e.target as HTMLInputElement;
        file = target.files?.[0] ?? null;
    }

    function openFileDialog() {
        fileInputEl?.click();
    }

    async function getAllGroup() {
        try {
            const response = await fetch('/api/Group/findAllNameGroup/', {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await response.json();
            groupList = data.groups ?? [];
            
        } catch (e) {
            console.error('getAllFormations error', e);
            return [];
        }
    }
    onMount(() => {
        getAllGroup();
    });

    function handleExport() {
        const group = selectedGroup || 'all';
        const format = exportFormat || 'csv';
        console.log(`Export ${format.toUpperCase()}: ${startDate} to ${endDate}, group: ${group}`);
        
    }
</script>
<section class="p-6">
    <h3 class="text-xl font-semibold mb-6 flex items-center gap-2">
        <span class="text-gray-600">☰</span>
        Import / Export des Données
    </h3>
    <section class="grid grid-cols-2 gap-6">
        <div class="border-2 border-gray-300 rounded-lg p-6 flex flex-col w-full">
            <div class="flex gap-3 mb-6">
                <button type="button" on:click={() => { selectedSection = 'users'; file = null; }} disabled={selectedSection === 'users'} class="flex-1 px-4 py-3 rounded bg-gray-600 text-white hover:bg-gray-700 disabled:bg-gray-700 flex items-center justify-center gap-2">
                    <span>👤</span>
                    <span class="text-sm">Import de données</span>
                </button>
                <button type="button" on:click={() => { selectedSection = 'absences'; file = null; }} disabled={selectedSection === 'absences'} class="flex-1 px-4 py-3 rounded bg-gray-500 text-white hover:bg-gray-600 disabled:bg-gray-600 text-sm">
                    Choisir le formation
                </button>
            </div>

            {#if selectedSection === 'users'}
                <div class="border-2 border-dashed border-gray-300 rounded-lg p-16 text-center bg-white mb-6 flex-grow flex flex-col items-center justify-center">
                    <div class="flex flex-col items-center gap-3">
                        <div class="text-gray-400 text-5xl mb-2">☁</div>
                        <p class="text-gray-600 text-sm mb-3">Glissez vos fichiers<br/>ici ou</p>
                        <input type="file" accept=".csv" bind:this={fileInputEl} on:change={onFileChange} style="display:none" />
                        <button type="button" on:click={openFileDialog} class="px-8 py-2 bg-gray-600 text-white rounded hover:bg-gray-700">
                            Parcourir
                        </button>
                    </div>
                </div>
            {:else}
                <div class="border-2 border-dashed border-gray-300 rounded-lg p-16 text-center bg-white mb-6 flex-grow flex flex-col items-center justify-center">
                    <div class="flex flex-col items-center gap-3">
                        <div class="text-gray-400 text-5xl mb-2">☁</div>
                        <p class="text-gray-600 text-sm mb-3">Glissez vos fichiers<br/>ici ou</p>
                        <input type="file" accept=".csv" bind:this={fileInputEl} on:change={onFileChange} style="display:none" />
                        <button type="button" on:click={openFileDialog} class="px-8 py-2 bg-gray-600 text-white rounded hover:bg-gray-700">
                            Parcourir
                        </button>
                    </div>
                </div>
            {/if}

            <div class="grid grid-cols-1 gap-3 mt-auto">
                <button type="button" class="w-full px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 flex items-center justify-center gap-2 text-sm">
                    <span>👥</span>
                    <span>Utilisateurs</span>
                </button>
                <button type="button" class="w-full px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 flex items-center justify-center gap-2 text-sm">
                    <span>📋</span>
                    <span>Absences</span>
                </button>
            </div>
        </div>

        <div class="border-2 border-gray-300 rounded-lg p-6 flex flex-col w-full">
            <div class="mb-6">
                <p class="text-gray-700 font-medium mb-4 flex items-center gap-2">
                    <span>📤</span>
                    <span>Export de données</span>
                </p>
                <p class="text-sm text-gray-600 mb-2">Période d'export</p>
                <div class="grid grid-cols-2 gap-3 mb-4">
                    <input type="date" bind:value={startDate} placeholder="jj/mm/aaaa" class="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <input type="date" bind:value={endDate} placeholder="jj/mm/aaaa" class="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div class="mb-6">
                    <input type="text" placeholder="Choisir la formation" class="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-500" />
                </div>
            </div>
            
            <div class="space-y-3 flex-grow flex flex-col">
                <button type="button" class="w-full px-4 py-3 bg-gray-600 text-white rounded hover:bg-gray-700 flex items-center justify-center gap-2">
                    <span>📄</span>
                    <span>Excel</span>
                </button>
                <button type="button" class="w-full px-4 py-3 bg-gray-600 text-white rounded hover:bg-gray-700 flex items-center justify-center gap-2">
                    <span class="text-red-500">📕</span>
                    <span>PDF</span>
                </button>
                <button type="button" on:click={handleExport} class="w-full px-4 py-3 bg-gray-600 text-white rounded hover:bg-gray-700 flex items-center justify-center gap-2">
                    <span>⬇</span>
                    <span>Exporter tout</span>
                </button>
            </div>
        </div>
    </section>
</section>