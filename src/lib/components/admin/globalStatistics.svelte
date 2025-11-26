<script lang="ts">
	import { onMount } from "svelte";
    let totalAbsence:number = 0;
    let totalRetard:number = 0;
    let totalIncident:number = 0;

    async function getTotalAbsence(){
        const response = await fetch('/api/Absence/absenceCount',{
            method: 'GET',
			headers: { 'Content-Type': 'application/json' }
        })
        const data = await response.json();
        totalAbsence = data.totalAbsence

    }
    async function getTotalRetard(){
        const response = await fetch('/api/Retard/retardCount',{
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        })
        const data = await response.json();
        totalRetard = data.totalRetard
    }
    onMount(async () => {
		getTotalAbsence();
        getTotalRetard();
        totalIncident = totalAbsence + totalRetard;
	});

	

</script>
<section>
    <div>
        <h4>Statistiques Globales</h4>
    </div>
    <div>
        <div>
            <h3>{totalRetard}</h3>
            <p>Retards ce mois</p>
        </div>
        <div>
            <h3>{totalAbsence}</h3>
            <p>Absences ce mois</p>
        </div>
    </div>
    <div>

    </div>
</section>