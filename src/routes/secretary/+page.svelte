<script lang="ts">
	import { onMount } from 'svelte';

	import Card from '$lib/components/Card.svelte';
	import RecentAbsences from '$lib/components/secretary/RecentAbsences.svelte';
	import Alerts from '$lib/components/secretary/Alerts.svelte';
	import StudentSearchBar from '$lib/components/secretary/StudentSearchBar.svelte';
	import ImportExportData from '../admin/components/importExportData.svelte';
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

<!-- Layout inspiré du design exemple (visuel uniquement) -->
<div class="min-h-screen bg-gray-50">
	<!-- Header -->
	<header class="border-b bg-white shadow-sm">
		<div class="px-6 py-4 lg:px-8">
			<div class="flex items-center justify-between gap-4">
				<div>
					<h1 class="text-2xl font-semibold text-gray-900">Tableau de bord - Secrétariat</h1>
					<p class="mt-1 text-sm text-gray-500">Gestion des absences, justificatifs, alertes et outils</p>
				</div>

				<div class="flex items-center gap-3">
					<div class="hidden text-right sm:block">
						<p class="text-sm font-medium text-gray-900">Secrétariat</p>
						<p class="text-xs text-gray-500">Espace administratif</p>
					</div>
					<div class="h-10 w-10 rounded-full bg-gray-200"></div>
				</div>
			</div>
		</div>
	</header>

	<main class="space-y-8 p-6 lg:p-8">
		<!-- Cards -->
		<section class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
			<div class="rounded-lg border bg-white p-6 shadow-sm">
				<Card
					label="Absences en attente"
					value={cards.absencesPending}
					iconClass="fa-solid fa-user-minus"
					iconBg="bg-indigo-50 text-indigo-600"
					iconRing="ring-indigo-100"
				/>
			</div>

			<div class="rounded-lg border bg-white p-6 shadow-sm">
				<Card
					label="Justificatifs à valider"
					value={cards.justificatifsToValidate}
					iconClass="fa-solid fa-file-circle-check"
					iconBg="bg-emerald-50 text-emerald-600"
					iconRing="ring-emerald-100"
				/>
			</div>

			<div class="rounded-lg border bg-white p-6 shadow-sm">
				<Card
					label="Étudiants critiques"
					value={cards.criticalStudents}
					iconClass="fa-solid fa-circle-exclamation"
					iconBg="bg-rose-50 text-rose-600"
					iconRing="ring-rose-100"
				/>
			</div>

			<div class="rounded-lg border bg-white p-6 shadow-sm">
				<Card
					label="Retards non régularisés"
					value={cards.lateUnregularized}
					iconClass="fa-solid fa-hourglass-end"
					iconBg="bg-amber-50 text-amber-600"
					iconRing="ring-amber-100"
				/>
			</div>
		</section>

		{#if errorCards}
			<div class="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
				{errorCards}
			</div>
		{/if}

		<!-- Recherche + fiche étudiant -->
		<section class="grid gap-6 lg:grid-cols-3">
			<div class="rounded-lg border bg-white shadow-sm lg:col-span-1">
				<div class="border-b p-6">
					<h2 class="text-lg font-semibold text-gray-900">Rechercher un étudiant</h2>
					<p class="mt-1 text-sm text-gray-500">Trouver rapidement un étudiant</p>
				</div>
				<div class="p-6 space-y-4">
					<StudentSearchBar on:selectStudent={onSelectStudent} />

					{#if selectedStudent}
						<div class="rounded-md bg-gray-50 p-3 text-sm text-gray-700">
							<span class="font-medium">Sélection :</span>
							{selectedStudent.name}
							{#if selectedStudent.classe}
								<span class="text-gray-500"> — {selectedStudent.classe}</span>
							{/if}
						</div>
					{/if}
				</div>
			</div>

			<div class="rounded-lg border bg-white shadow-sm lg:col-span-2">
				<div class="border-b p-6">
					<h2 class="text-lg font-semibold text-gray-900">Informations étudiant</h2>
					<p class="mt-1 text-sm text-gray-500">Détails et statut</p>
				</div>

				<div class="p-6 min-h-[140px]">
					{#if !selectedStudent}
						<div class="rounded-md border border-dashed bg-gray-50 p-4 text-sm text-gray-500">
							Sélectionnez un étudiant pour afficher ses informations.
						</div>
					{:else if loadingStudent}
						<p class="text-sm text-gray-600">Chargement…</p>
					{:else if errorStudent}
						<p class="text-sm text-red-600">{errorStudent}</p>
					{:else if studentDetails}
						<div class="space-y-1">
							<div class="text-xl font-semibold text-gray-900">{studentDetails.name}</div>
							<div class="text-sm text-gray-600">
								ID étudiant: {studentDetails.id} — ID utilisateur: {studentDetails.userId}
							</div>
							<div class="text-sm text-gray-700">
								Classe: {studentDetails.classe ?? '-'} • Alternance:
								{studentDetails.enAlternance ? 'Oui' : 'Non'}
							</div>
						</div>
					{/if}
				</div>
			</div>
		</section>

		<!-- Outils -->
		<section class="grid gap-6 lg:grid-cols-2">
			<div class="rounded-lg border bg-white shadow-sm">
				<div class="border-b p-6">
					<h2 class="text-lg font-semibold text-gray-900">Feuille d’émargement</h2>
					<p class="mt-1 text-sm text-gray-500">Génération / consultation</p>
				</div>
				<div class="p-6">
					<AttendanceSheet />
				</div>
			</div>

			<div class="rounded-lg border bg-white shadow-sm">
				<div class="border-b p-6">
					<h2 class="text-lg font-semibold text-gray-900">Ajouter une absence / un retard</h2>
					<p class="mt-1 text-sm text-gray-500">Saisie manuelle</p>
				</div>
				<div class="p-6">
					<AddAbsenceRetard />
				</div>
			</div>
		</section>

		<!-- Absences + alertes -->
		<section class="grid gap-6 lg:grid-cols-2">
			<div class="rounded-lg border bg-white shadow-sm">
				<div class="border-b p-6">
					<h2 class="text-lg font-semibold text-gray-900">Absences récentes</h2>
					<p class="mt-1 text-sm text-gray-500">À traiter en priorité</p>
				</div>
				<div class="p-6">
					<RecentAbsences />
				</div>
			</div>

			<div class="rounded-lg border bg-white shadow-sm">
				<div class="border-b p-6">
					<h2 class="text-lg font-semibold text-gray-900">Alertes</h2>
					<p class="mt-1 text-sm text-gray-500">Points de vigilance</p>
				</div>
				<div class="p-6">
					<Alerts />
				</div>
			</div>
		</section>

		<!-- Import / Export -->
		<section class="rounded-lg border bg-white shadow-sm">
			<div class="border-b p-6">
				<h2 class="text-lg font-semibold text-gray-900">Import / Export des données</h2>
				<p class="mt-1 text-sm text-gray-500">Sauvegarde, migration, échanges</p>
			</div>
			<div class="p-6">
				<ImportExportData />
			</div>
		</section>
	</main>
</div>
