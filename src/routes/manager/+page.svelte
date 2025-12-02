<script lang="ts">
	import DropDown from '$lib/components/dropDown.svelte';
	import type { alertsGroupRow } from '$lib/models/alertsGroupRow';
	import type { ResponsiblePromotionRow } from '$lib/models/responsilbePromotionRow';
    import { sessionStore } from '$lib/store/sessionStore';
	import { onMount } from 'svelte';
	let session = sessionStore.get();
    let managerId = session ? session.userId: null;
    let promotionsManager: ResponsiblePromotionRow[] = [];
    let selectedPromotion: string = '';
    let totalStudents: number = 0;
    let attendanceRate: number = 0;
    let activeAlerts: number = 0;
    let convocations: number = 0;
    let alertsByGroup: alertsGroupRow[] = [];
    let groupAttendanceData: { groupName: string; attendanceRate: number }[] = [
        { groupName: 'Groupe A', attendanceRate: 95 },
        { groupName: 'Groupe B', attendanceRate: 88 },
        { groupName: 'Groupe C', attendanceRate: 92 }
    ];
        let dataAlert: {name:string; lastName:string; groupName:string; motif:string; typeAlert:string}[] = [
            {name:'John', lastName:'Doe', groupName:'Groupe A', motif:'Absence répétée', typeAlert:'Alerte 1'},
            {name:'Jane', lastName:'Smith', groupName:'Groupe B', motif:'Retard fréquent', typeAlert:'Alerte 2'},   
    ]
    let studentList: {name:string;lastName:string; groupName:string;attendance:number;nbAbs:number;nbRetard:number;Statut:string}[]=[
        {name:'John', lastName:'Doe', groupName:'Groupe A', attendance:95, nbAbs:2, nbRetard:1, Statut:'Régulier'},
        {name:'Jane', lastName:'Smith', groupName:'Groupe B', attendance:88, nbAbs:4, nbRetard:3, Statut:'Alerte'},
        {name:'Alice', lastName:'Martin', groupName:'Groupe C', attendance:92, nbAbs:1, nbRetard:0, Statut:'Régulier'},
        {name:'Bob', lastName:'Dupont', groupName:'Groupe A', attendance:80, nbAbs:6, nbRetard:2, Statut:'Décrochage'}
    ]
    async function getPromotionWithManagerId() {
        const response = await fetch('/api/manager/getAllResponsiblePromotion',{
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ managerId })
        });
        if (response.ok) {
            const data = await response.json();
            promotionsManager = data.promotionsResponsable;
        } else {
            console.error('Failed to fetch promotions');
            return [];
        }
    }
    async function getOverviewDataForPromotion() {
      if (!selectedPromotion) return;
      try {
        const response = await fetch('/api/manager/getOverviewDataForPromotion',{
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ promotionName: selectedPromotion })
        });
        if (!response.ok) throw new Error('Failed to fetch overview data');
        const data = await response.json();
        totalStudents = data.totalStudents ?? 0;
        attendanceRate = data.totalAbsences ?? 0;
        activeAlerts = data.totalAlertes ?? 0;
        convocations = data.totalConvocations ?? 0;
      } catch (error) {
        console.error('Error fetching overview data:', error);
      }
    }
    async function getAttendanceByGroup() {
      try{
        const reponse = await fetch('/api/manager/getAttendanceByGroup',{
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ promotionName: selectedPromotion })
        });
      }
        catch(error){
            console.error('Error fetching attendance by group:', error);
        }
    }
    async function getAlertsByGroup() {
      try{
        const reponse = await fetch('/api/manager/getAlertsByGroup',{
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ promotionName: selectedPromotion })
        });
        const data = await reponse.json();
        alertsByGroup = data.alertsGroup ?? [];
      }
        catch(error){
            console.error('Error fetching alerts by group:', error);
        }
    }
    function handleChange(){
        getOverviewDataForPromotion();
      //  getAttendanceByGroup();
        //getAlertsByGroup();
    }
    onMount(() =>{
        getPromotionWithManagerId();
        
    })
</script>

<section class="p-6 bg-gray-50 min-h-screen">
    <section class="mb-6">
        <p class="mb-2 font-semibold text-gray-700">Sélection de l'année</p>
        <div class="inline-block">
            <DropDown 
                options={promotionsManager.map(promo => promo.nom)} 
                placeholder="Choisir une promotion"
                bind:selectedOption={selectedPromotion}
                on:change={handleChange}
             />
        </div>
    </section>
    <section class="mb-6">
        <div class="bg-white rounded-xl shadow p-6 flex flex-col md:flex-row gap-6 items-center md:items-stretch">
            <div class="flex-1">
                <h4 class="text-lg font-bold mb-4 text-gray-800">Vue d'ensemble - <span class="text-primary-600">{selectedPromotion}</span></h4>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div class="bg-gray-100 rounded-lg p-4 flex flex-col items-center">
                        <p class="text-2xl font-bold text-gray-900">{totalStudents}</p>
                        <p class="text-xs text-gray-500">Étudiants total</p>
                    </div>
                    <div class="bg-gray-100 rounded-lg p-4 flex flex-col items-center">
                        <p class="text-2xl font-bold text-green-600">{attendanceRate}%</p>
                        <p class="text-xs text-gray-500">Taux d'assiduité</p>
                    </div>
                    <div class="bg-gray-100 rounded-lg p-4 flex flex-col items-center">
                        <p class="text-2xl font-bold text-orange-500">{activeAlerts}</p>
                        <p class="text-xs text-gray-500">Alertes actives</p>
                    </div>
                    <div class="bg-gray-100 rounded-lg p-4 flex flex-col items-center">
                        <p class="text-2xl font-bold text-blue-500">{convocations}</p>
                        <p class="text-xs text-gray-500">Convocations</p>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <section class="mb-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="bg-white rounded-xl shadow p-6">
            <p class="font-semibold text-gray-700 mb-4">Tableau de bord par groupe</p>
            <div class="space-y-2">
                {#each groupAttendanceData as group}
                    <div class="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 border">
                        <span class="font-medium text-gray-800">{group.groupName}</span>
                        <span class="font-semibold {group.attendanceRate >= 90 ? 'text-green-600' : group.attendanceRate >= 80 ? 'text-yellow-500' : 'text-red-500'}">{group.attendanceRate}%</span>
                    </div>
                {/each}
            </div>
        </div>
        <div class="bg-white rounded-xl shadow p-6 flex flex-col items-center justify-center">
            <p class="font-semibold text-gray-700 mb-2">Statistiques globales</p>
            <div class="w-full h-32 bg-gradient-to-r from-indigo-400 to-purple-500 rounded-lg flex items-center justify-center text-white font-bold text-lg mb-2">
                Graphique d'assiduité
            </div>
            <div class="text-xs text-green-700 font-semibold">Tendance annuelle <span class="ml-1">+2.3% vs année précédente</span></div>
        </div>
    </section>

    <section class="mb-6">
        <p class="font-semibold text-gray-700 mb-4">Alertes de décrochage</p>
        <div class="space-y-3">
            {#each dataAlert as alert, i}
                <div class="flex items-center justify-between p-4 rounded-lg border {i === 0 ? 'bg-red-50 border-red-200' : 'bg-yellow-50 border-yellow-200'}">
                    <div>
                        <p class="font-semibold {i === 0 ? 'text-red-700' : 'text-yellow-700'}">{alert.name} {alert.lastName} - {alert.groupName}</p>
                        <p class="text-xs text-gray-600">Motif: {alert.motif}</p>
                    </div>
                    <button class="px-4 py-2 rounded font-bold text-white {i === 0 ? 'bg-red-500 hover:bg-red-600' : 'bg-yellow-500 hover:bg-yellow-600'}">
                        {alert.typeAlert}
                    </button>
                </div>
            {/each}
        </div>
    </section>

    <section>
        <div class="flex items-center justify-between mb-2">
            <p class="font-semibold text-gray-700">Liste des étudiants</p>
            <div class="flex items-center gap-2">
                <input type="text" placeholder="Rechercher..." class="border rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" />
                <button class="p-2 bg-primary-600 text-white rounded hover:bg-primary-700" aria-label="Rechercher">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z" /></svg>
                </button>
            </div>
        </div>
        <div class="overflow-x-auto">
            <table class="min-w-full bg-white rounded-xl shadow">
                <thead>
                    <tr class="bg-gray-100 text-gray-700 text-xs uppercase">
                        <th class="px-4 py-2 text-left">Étudiant</th>
                        <th class="px-4 py-2 text-left">Groupe</th>
                        <th class="px-4 py-2 text-left">Assiduité</th>
                        <th class="px-4 py-2 text-left">Retard</th>
                        <th class="px-4 py-2 text-left">Statut</th>
                    </tr>
                </thead>
                <tbody>
                {#each studentList as student}
                    <tr class="border-b last:border-none hover:bg-gray-50">
                        <td class="px-4 py-2 flex items-center gap-2">
                            <span class="font-medium text-gray-800">{student.name} {student.lastName}</span>
                        </td>
                        <td class="px-4 py-2">{student.groupName}</td>
                        <td class="px-4 py-2 {student.attendance >= 90 ? 'text-green-600 font-bold' : student.attendance >= 80 ? 'text-yellow-500 font-bold' : 'text-red-500 font-bold'}">{student.attendance}%</td>
                        <td class="px-4 py-2 text-xs text-gray-600">Abs: {student.nbAbs} / Retard: {student.nbRetard}</td>
                        <td class="px-4 py-2">
                            <span class="px-2 py-1 rounded text-xs font-semibold {student.Statut === 'Régulier' ? 'bg-green-100 text-green-700' : student.Statut === 'Alerte' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}">
                                {student.Statut}
                            </span>
                        </td>
                    </tr>
                {/each}
                </tbody>
            </table>
        </div>
    </section>
</section>