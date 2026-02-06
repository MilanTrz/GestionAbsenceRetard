<script lang="ts">
	import { onMount } from 'svelte';

	import Card from '$lib/components/Card.svelte';
	import RecentAbsences from '$lib/components/secretary/pagesComponent/RecentAbsences.svelte';
	import QuickActions from '$lib/components/secretary/pagesComponent/QuickActions.svelte';
	import Alerts from '$lib/components/secretary/pagesComponent/Alerts.svelte';
	import StudentSearchBar from '$lib/components/secretary/pagesComponent/StudentSearchBar.svelte';

	let loadingCards = false;
	let errorCards = '';

	let cards = {
		absencesPending: 0,
		justificatifsToValidate: 0,
		criticalStudents: 0,
		lateUnregularized: 0
	};

	let selectedStudentId = '';

	let loadingStudent = false;
	let errorStudent = '';
	let studentDetails: any = null;

	async function loadDashboardCards() {
		loadingCards = true;
		try {
			const res = await fetch('/secretary', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ action: 'dashboardCards' })
			});
			const data = await res.json();
			cards = data.cards ?? cards;
		} finally {
			loadingCards = false;
		}
	}

	async function loadStudentDetails(studentId: string) {
		loadingStudent = true;
		errorStudent = '';
		studentDetails = null;

		try {
			const res = await fetch('/secretary', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ studentId })
			});

			const data = await res.json();
			studentDetails = data.individualStudent ?? null;
			if (!studentDetails) errorStudent = 'Étudiant introuvable';
		} catch (e: any) {
			errorStudent = String(e);
		} finally {
			loadingStudent = false;
		}
	}

	function onSelectStudent(e: CustomEvent<{ idEtudiant: string }>) {
		selectedStudentId = e.detail.idEtudiant;
		loadStudentDetails(selectedStudentId);
	}

	onMount(loadDashboardCards);
</script>

<section class="p-8 space-y-8">
	<h1 class="text-2xl font-bold">Secrétariat pédagogique</h1>

	<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
		<Card label="Absences en attente" value={cards.absencesPending} />
		<Card label="Justificatifs à valider" value={cards.justificatifsToValidate} />
		<Card label="Étudiants critiques" value={cards.criticalStudents} />
		<Card label="Retards non régularisés" value={cards.lateUnregularized} />
	</div>

	<StudentSearchBar on:selectStudent={onSelectStudent} />

	{#if selectedStudentId}
		<div class="rounded-xl border p-4">
			{#if loadingStudent}
				Chargement…
			{:else if errorStudent}
				<div class="text-red-600">{errorStudent}</div>
			{:else if studentDetails}
				<div class="font-semibold text-lg">{studentDetails.name}</div>
				<div class="text-sm text-slate-600">
					ID étudiant: {studentDetails.id} — ID utilisateur: {studentDetails.userId}
				</div>
				<div class="text-sm">
					Classe: {studentDetails.classe ?? '-'} —
					Alternance: {studentDetails.enAlternance ? 'Oui' : 'Non'}
				</div>
			{/if}
		</div>
	{/if}

	<RecentAbsences />
	<QuickActions />
	<Alerts />
</section>
