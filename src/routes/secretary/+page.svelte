<script lang="ts">
	import Card from '$lib/components/Card.svelte';
	import RecentAbsences from '$lib/components/secretary/RecentAbsences.svelte';
	import QuickActions from '$lib/components/secretary/QuickActions.svelte';
	import Alerts from '$lib/components/secretary/Alerts.svelte';
	import { dashboardMock } from '$lib/mocks/dashboardMock';

	let selectedClass = '';

	// Générer recentAbsences depuis ton mock pour test
	let recentAbsences = dashboardMock.absentsStudents.map((s) => ({
		id: s.id,
		studentName: s.name,
		date: s.date,
		module: s.cours,
		justificatif: s.justification,
		statut:
			s.justification === 'Non justifiée'
				? 'Urgence'
				: s.justification === 'Ajouté'
					? 'À vérifier'
					: 'OK',
		action: s.justification === 'Validé' ? 'Archiver' : 'Valider'
	}));
</script>

<main class="min-h-screen space-y-8 bg-gray-100 p-8">
	<h1 class="text-2xl font-bold text-gray-800">Secrétariat pédagogique</h1>

	<!-- Résumé statistique -->
	<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
		<Card
			label="Absences ce semestre"
			value={dashboardMock.individualStudent.stats.totalAbsences.toString()}
		/>
		<Card
			label="Absences non justifiées"
			value={dashboardMock.individualStudent.stats.unjustifiedAbsences.toString()}
		/>
		<Card
			label="DS à rattraper"
			value={dashboardMock.individualStudent.stats.dsToCatchUp.toString()}
		/>
		<Card label="Classes" value={dashboardMock.classes.length.toString()} />
	</div>

	<!-- Tableau des absences récentes -->
	<RecentAbsences />
	<QuickActions />
	<Alerts />
</main>
