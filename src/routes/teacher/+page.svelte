<script lang="ts">
	import Card from '$lib/components/Card.svelte';
	import AbsentsStudents from '$lib/components/teacher/AbsentsStudents.svelte';
	import IndividualStudent from '$lib/components/teacher/IndividualStudent.svelte';
	import RetakeDS from '$lib/components/teacher/RetakeDS.svelte';
	import SelectClasses from '$lib/components/teacher/SelectClasses.svelte';

	import { dashboardMock } from '$lib/mocks/dashboardMock';
</script>

<section class="space-y-8">
	<!-- Cards -->
	<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
		<Card
			label="Absences ce semestre"
			value={dashboardMock.individualStudent.stats.totalAbsences.toString()}
			comparison={`+${dashboardMock.individualStudent.stats.totalAbsences - 2} vs semestre dernier`}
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

	<!-- Filtres -->
	<SelectClasses classes={dashboardMock.classes} />

	<!-- Étudiants absents -->
	<AbsentsStudents students={dashboardMock.absentsStudents} />

	<!-- Suivi individuel -->
	<IndividualStudent student={dashboardMock.individualStudent} />

	<!-- DS à rattraper -->
	<RetakeDS dsList={dashboardMock.retakeDS} />
</section>
