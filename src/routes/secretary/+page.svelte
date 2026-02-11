<script lang="ts">
	import { onMount } from 'svelte';

	import Card from '$lib/components/Card.svelte';
	import RecentAbsences from '$lib/components/secretary/RecentAbsences.svelte';
	import Alerts from '$lib/components/secretary/Alerts.svelte';
	import StudentSearchBar from '$lib/components/secretary/StudentSearchBar.svelte';
	import ImportExportData from '$lib/components/admin/importExportData.svelte';
	import AddAbsenceRetard from '$lib/components/secretary/AddAbsenceRetard.svelte';
	import AttendanceSheet from '$lib/components/secretary/AttendanceSheet.svelte';

	let loadingCards = false;
	let errorCards = '';

	let cards = {
		absencesPending: 0,
		justificatifsToValidate: 0,
		criticalStudents: 0,
		lateUnregularized: 0
	};

	let selectedStudent: {
		idEtudiant: string;
		name: string;
		classe?: string;
	} | null = null;

	let loadingStudent = false;
	let errorStudent = '';
	let studentDetails: any = null;

	async function loadDashboardCards() {
		loadingCards = true;
		errorCards = '';
		try {
			const res = await fetch('/secretary', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ action: 'dashboardCards' })
			});
			const data = await res.json().catch(() => ({}));
			cards = data.cards ?? cards;
		} catch (e: any) {
			errorCards = String(e);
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
				body: JSON.stringify({ action: 'individualStudent', studentId })
			});

			const data = await res.json().catch(() => ({}));

			if (!res.ok) {
				errorStudent = data?.error ? String(data.error) : `Erreur serveur (${res.status})`;
				return;
			}

			studentDetails = data.individualStudent ?? null;
			if (!studentDetails) errorStudent = 'Étudiant introuvable';
		} catch (e: any) {
			errorStudent = String(e);
		} finally {
			loadingStudent = false;
		}
	}

	function onSelectStudent(e: CustomEvent<{ idEtudiant: string; name: string; classe?: string }>) {
		selectedStudent = {
			idEtudiant: e.detail.idEtudiant,
			name: e.detail.name,
			classe: e.detail.classe
		};

		loadStudentDetails(selectedStudent.idEtudiant);
	}

	onMount(loadDashboardCards);
</script>

<section class="p-8 space-y-10 bg-slate-50 min-h-screen">
	<header class="space-y-1">
		<h1 class="text-3xl font-bold text-slate-900">Secrétariat</h1>
	</header>

	<section>
		<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
			<Card
				label="Absences en attente"
				value={cards.absencesPending}
				iconClass="fa-solid fa-user-minus"
				iconBg="bg-indigo-50 text-indigo-600"
				iconRing="ring-indigo-100"
			/>

			<Card
				label="Justificatifs à valider"
				value={cards.justificatifsToValidate}
				iconClass="fa-solid fa-file-circle-check"
				iconBg="bg-emerald-50 text-emerald-600"
				iconRing="ring-emerald-100"
			/>

			<Card
				label="Étudiants critiques"
				value={cards.criticalStudents}
				iconClass="fa-solid fa-circle-exclamation"
				iconBg="bg-rose-50 text-rose-600"
				iconRing="ring-rose-100"
			/>

			<Card
				label="Retards non régularisés"
				value={cards.lateUnregularized}
				iconClass="fa-solid fa-hourglass-end"
				iconBg="bg-amber-50 text-amber-600"
				iconRing="ring-amber-100"
			/>
		</div>

		{#if errorCards}
			<div class="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
				{errorCards}
			</div>
		{/if}
	</section>

	<section class="grid gap-6 lg:grid-cols-3">
		<div class="lg:col-span-1">
			<div class="rounded-xl border bg-white p-4 space-y-4">
				<h2 class="font-semibold text-lg">Rechercher un étudiant</h2>
				<StudentSearchBar on:selectStudent={onSelectStudent} />

				{#if selectedStudent}
					<div class="text-sm text-slate-700">
						<span class="font-medium">Sélection :</span>
						{selectedStudent.name}
						{#if selectedStudent.classe}
							<span class="text-slate-500"> — {selectedStudent.classe}</span>
						{/if}
					</div>
				{/if}
			</div>
		</div>

		<div class="lg:col-span-2">
			<div class="rounded-xl border bg-white p-4 min-h-[120px]">
				{#if !selectedStudent}
					<p class="text-slate-500">Sélectionnez un étudiant pour afficher ses informations.</p>
				{:else if loadingStudent}
					<p>Chargement…</p>
				{:else if errorStudent}
					<p class="text-red-600">{errorStudent}</p>
				{:else if studentDetails}
					<div class="space-y-1">
						<div class="text-xl font-semibold">{studentDetails.name}</div>
						<div class="text-sm text-slate-600">
							ID étudiant: {studentDetails.id} — ID utilisateur: {studentDetails.userId}
						</div>
						<div class="text-sm">
							Classe: {studentDetails.classe ?? '-'} • Alternance:
							{studentDetails.enAlternance ? 'Oui' : 'Non'}
						</div>
					</div>
				{/if}
			</div>
		</div>
	</section>

	<section class="grid gap-6 lg:grid-cols-2">
		<div class="rounded-xl border bg-white p-4 space-y-4">
			<h2 class="font-semibold text-lg">Feuille d’émargement</h2>
			<AttendanceSheet />
		</div>

		<div class="rounded-xl border bg-white p-4 space-y-4">
			<h2 class="font-semibold text-lg">Ajouter une absence / un retard</h2>
			<AddAbsenceRetard />
		</div>
	</section>

	<section class="grid gap-6 lg:grid-cols-2">
		<div class="rounded-xl border bg-white p-4 space-y-4">
			<h2 class="font-semibold text-lg">Absences récentes</h2>
			<RecentAbsences />
		</div>

		<div class="rounded-xl border bg-white p-4 space-y-4">
			<h2 class="font-semibold text-lg">Alertes</h2>
			<Alerts />
		</div>
	</section>

	<section class="rounded-xl border bg-white p-4 space-y-4">
		<h2 class="font-semibold text-lg">Import / Export des données</h2>
		<ImportExportData />
	</section>
</section>
