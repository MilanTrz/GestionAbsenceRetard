<script lang="ts">
	import { onMount } from 'svelte';

	import Card from '$lib/components/Card.svelte';
	import RecentAbsences from '$lib/components/secretary/RecentAbsences.svelte';
	import Alerts from '$lib/components/secretary/Alerts.svelte';
	import StudentSearchBar from '$lib/components/secretary/StudentSearchBar.svelte';
	import ImportExportData from '$lib/components/importExportData.svelte';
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

<div class="min-h-screen bg-gray-50">
	<header class="border-b bg-white shadow-sm">
		<div class="px-6 py-4 lg:px-8">
			<div class="flex items-center justify-between gap-4">
				<div>
					<h1 class="text-2xl font-semibold text-gray-900">Tableau de bord</h1>
					<p class="mt-1 text-sm text-gray-500">Secrétariat — vue d’ensemble et actions.</p>
				</div>

				<div class="flex items-center gap-3">
					<div class="hidden text-right sm:block">
						<p class="text-sm font-medium text-gray-900">Secrétariat</p>
						<p class="text-xs text-gray-500">Gestion des absences</p>
					</div>
					<div class="h-10 w-10 rounded-full bg-gray-200"></div>
				</div>
			</div>
		</div>
	</header>

	<main class="space-y-8 p-6 lg:p-8">
		<section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
		</section>

		{#if errorCards}
			<div class="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
				{errorCards}
			</div>
		{/if}

		<section class="grid gap-6 lg:grid-cols-3">
			<div class="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-1">
				<div class="border-b border-slate-100 px-6 py-4">
					<h2 class="text-lg font-semibold text-slate-900">Rechercher un étudiant</h2>
					<p class="text-sm text-slate-500">Trouver rapidement un étudiant</p>
				</div>
				<div class="px-6 py-4 space-y-4">
					<StudentSearchBar on:selectStudent={onSelectStudent} />

					{#if selectedStudent}
						<div class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
							<span class="font-semibold text-slate-900">Sélection :</span>
							<span class="ml-2">{selectedStudent.name}</span>
							{#if selectedStudent.classe}
								<span class="text-slate-500"> — {selectedStudent.classe}</span>
							{/if}
						</div>
					{/if}
				</div>
			</div>

			<div class="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
				<div class="border-b border-slate-100 px-6 py-4">
					<h2 class="text-lg font-semibold text-slate-900">Informations étudiant</h2>
					<p class="text-sm text-slate-500">Détails et statut</p>
				</div>

				<div class="px-6 py-4 min-h-[140px]">
					{#if !selectedStudent}
						<div class="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
							Sélectionnez un étudiant pour afficher ses informations.
						</div>
					{:else if loadingStudent}
						<p class="text-sm text-slate-500">Chargement...</p>
					{:else if errorStudent}
						<p class="text-sm text-red-600">Erreur : {errorStudent}</p>
					{:else if studentDetails}
						<div class="space-y-1">
							<div class="text-xl font-semibold text-slate-900">{studentDetails.name}</div>
							<div class="text-sm text-slate-600">
								ID étudiant: {studentDetails.id} — ID utilisateur: {studentDetails.userId}
							</div>
							<div class="text-sm text-slate-700">
								Classe: {studentDetails.classe ?? '-'} • Alternance:
								{studentDetails.enAlternance ? 'Oui' : 'Non'}
							</div>
						</div>
					{/if}
				</div>
			</div>
		</section>

		<section class="grid gap-6 lg:grid-cols-2">
			<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
				<div class="border-b border-slate-100 px-6 py-4">
					<h2 class="text-lg font-semibold text-slate-900">Feuille d’émargement</h2>
					<p class="text-sm text-slate-500">Génération / consultation</p>
				</div>
				<div class="px-6 py-4">
					<AttendanceSheet />
				</div>
			</div>

			<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
				<div class="border-b border-slate-100 px-6 py-4">
					<h2 class="text-lg font-semibold text-slate-900">Ajouter une absence / un retard</h2>
					<p class="text-sm text-slate-500">Saisie manuelle</p>
				</div>
				<div class="px-6 py-4">
					<AddAbsenceRetard />
				</div>
			</div>
		</section>

		<section class="grid gap-6 lg:grid-cols-2">
			<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
				<div class="border-b border-slate-100 px-6 py-4">
					<h2 class="text-lg font-semibold text-slate-900">Absences récentes</h2>
					<p class="text-sm text-slate-500">À traiter en priorité</p>
				</div>
				<div class="px-6 py-4">
					<RecentAbsences />
				</div>
			</div>

			<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
				<div class="border-b border-slate-100 px-6 py-4">
					<h2 class="text-lg font-semibold text-slate-900">Alertes</h2>
					<p class="text-sm text-slate-500">Points de vigilance</p>
				</div>
				<div class="px-6 py-4">
					<Alerts />
				</div>
			</div>
		</section>

		<section class="rounded-2xl border border-slate-200 bg-white shadow-sm">
			<div class="border-b border-slate-100 px-6 py-4">
				<h2 class="text-lg font-semibold text-slate-900">Import / Export des données</h2>
				<p class="text-sm text-slate-500">Sauvegarde, migration, échanges</p>
			</div>
			<div class="px-6 py-4">
				<ImportExportData />
			</div>
		</section>
	</main>
</div>
