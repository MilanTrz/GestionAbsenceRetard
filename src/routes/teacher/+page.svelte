<script lang="ts">
	import Card from '$lib/components/Card.svelte';
	import AbsentsStudents from '$lib/components/AbsentsStudents.svelte';
	import IndividualStudent from '$lib/components/IndividualStudent.svelte';
	import RetakeDS from '$lib/components/RetakeDS.svelte';
	import SelectClasses from '$lib/components/SelectClasses.svelte';
</script>

<section class="space-y-8">
	<!-- Cards -->
	<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
		<Card
			label="Absences ce semestre"
			value="3"
			comparison="+1 vs semestre dernier"
			iconClass="fa-solid fa-user-minus"
			iconBg="bg-indigo-50 text-indigo-600"
			iconRing="ring-indigo-100"
		/>
		<Card
			label="Retards ce mois"
			value="5"
			comparison="-2 vs semestre dernier"
			iconClass="fa-solid fa-clock"
			iconBg="bg-sky-50 text-sky-600"
			iconRing="ring-sky-100"
		/>
	</div>

	<!-- Étudiants absents -->
     <SelectClasses />
	<AbsentsStudents />
    <IndividualStudent />
    <RetakeDS />
</section>
