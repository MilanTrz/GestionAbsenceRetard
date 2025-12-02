<script lang="ts">
	import DropDown from '$lib/components/dropDown.svelte';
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
    onMount(() =>{
        getPromotionWithManagerId();
        
    })
</script>
<section>
    <section>
        <p>Selection de l'année</p>
        <DropDown 
            options={promotionsManager.map(promo => promo.nom)} 
            placeholder="Choisir une promotion"
            bind:selectedOption={selectedPromotion}
            on:change={getOverviewDataForPromotion}>
        </DropDown>
    </section>
    <section>
        <div>
            <h4>Vue d'ensemble- {selectedPromotion}</h4>
            <div>
                <p>{totalStudents}</p>
                <p>Etudiants Total</p>
            </div>
            <div>
                <p>{attendanceRate}</p>
                <p>Taux d'assiduité</p>
            </div>
            <div>
                <p>{activeAlerts}</p>
                <p>Alertes Actives</p>
            </div>
            <div>
                <p>{convocations}</p>
                <p>Convocations</p>
            </div>
        </div>
    </section>
</section>