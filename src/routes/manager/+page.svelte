<script lang="ts">
	import DropDown from '$lib/components/dropDown.svelte';
	import type { ResponsiblePromotionRow } from '$lib/models/responsiblePromotionRow';
	import { sessionStore } from '$lib/store/sessionStore';
	import { onMount } from 'svelte';
	import Modal from '$lib/components/modal.svelte';
	import type { studentList } from '$lib/models/studentList';
	import {Chart,type ChartData } from 'chart.js/auto'
	import type { datachartModel } from '$lib/models/datachartModel';
	let session = sessionStore.get();

	let managerId = session ? session.userId : null;
	let managerName = session ? session.userName : null;
	let promotionsManager: ResponsiblePromotionRow[] = [];
	let selectedPromotion: string = '';
	let totalStudents: number = 0;
	let attendanceRate: number = 0;
	let activeAlerts: number = 0;
	let convocations: number = 0;
	let isModalConvocationOpen: boolean = false;
	let reasonConvocation: string = '';
	let statDataChart:datachartModel;
	let canvas: HTMLCanvasElement;

	let absenceHistory: { date: string; cours: string; nbAbsence: number; totalStudent: number }[] =
		[];

	let groupAttendanceData: { groupName: string; attendanceRate: number }[] = [];
	let dataAlert: {
		name: string;
		lastName: string;
		groupName: string;
		motif: string;
		typeAlert: string;
	}[] = [];
	let studentsList:studentList[]  = [];
	let selectedStuddent: string = '';
		
		


	let manageConvocation: {
		name: string;
		lastName: string;
		date: string;
		send: string;
		state: string;
	}[] = [];

	let alertsPage: number = 1;
	let alertsPerPage: number = 3;
	let absenceHistoryPage: number = 1;
	let absenceHistoryPerPage: number = 3;
	let convocationsPage: number = 1;
	let convocationsPerPage: number = 3;

	$: paginatedAlerts = dataAlert.slice(
		(alertsPage - 1) * alertsPerPage,
		alertsPage * alertsPerPage
	);
	$: totalAlertsPages = Math.ceil(dataAlert.length / alertsPerPage);

	$: paginatedAbsenceHistory = absenceHistory.slice(
		(absenceHistoryPage - 1) * absenceHistoryPerPage,
		absenceHistoryPage * absenceHistoryPerPage
	);
	$: totalAbsenceHistoryPages = Math.ceil(absenceHistory.length / absenceHistoryPerPage);

	$: paginatedConvocations = manageConvocation.slice(
		(convocationsPage - 1) * convocationsPerPage,
		convocationsPage * convocationsPerPage
	);
	$: totalConvocationsPages = Math.ceil(manageConvocation.length / convocationsPerPage);

	let searchTerm = '';

	$: filteredStudents = studentsList.filter((student) => {
		if (!searchTerm) return true;
		const search = searchTerm.toLowerCase();
		return (
			student.name.toLowerCase().includes(search) ||
			student.lastName.toLowerCase().includes(search) ||
			student.groupName.toLowerCase().includes(search)
		);
	});

	async function getPromotionWithManagerId() {
		const response = await fetch('/api/managers/promotions', {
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
			const response = await fetch('/api/managers/overview', {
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
		try {
			const reponse = await fetch('/api/managers/attendance', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ promotionName: selectedPromotion })
			});
			const data = await reponse.json();
			groupAttendanceData = data.attendanceGroup ?? [];
		} catch (error) {
			console.error('Error fetching attendance by group:', error);
		}
	}
	async function getAlertsByGroup() {
		try {
			const reponse = await fetch('/api/managers/alerts', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ promotionName: selectedPromotion })
			});
			const data = await reponse.json();
			dataAlert = data.alertsGroup ?? [];
		} catch (error) {
			console.error('Error fetching alerts by group:', error);
		}
	}
	async function getStudentListByPromotion() {
		try {
			const reponse = await fetch('/api/managers/students', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ promotionName: selectedPromotion })
			});
			const data = await reponse.json();
			studentsList = data.studentList ?? [];
		} catch (error) {
			console.error('Error fetching student list by promotion:', error);
		}
	}
	async function getMissingHistory() {
		try {
			const reponse = await fetch('/api/managers/missingHistory', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ promotionName: selectedPromotion })
			});
			const data = await reponse.json();
			absenceHistory = data.absenceHistory ?? [];
		} catch (error) {
			console.error('Error fetching student list by promotion:', error);
		}
	}

	async function getConvocationManagement() {
		try {
			const reponse = await fetch('/api/managers/convocationManagement', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ promotionName: selectedPromotion })
			});
			const data = await reponse.json();
			manageConvocation = data.convocationManagement ?? [];
		} catch (error) {
			console.error('Error fetching convocation management:', error);
		}
	}

	async function handleChange() {
		await Promise.all([
			getOverviewDataForPromotion(),
			getAttendanceByGroup(),
			getAlertsByGroup(),
			getStudentListByPromotion(),
			getMissingHistory(),
			getConvocationManagement(),
			//loadDataforChart()
		]);
	}

	function addConvocation() {
		isModalConvocationOpen = true;
	}

	function handleClose() {
		isModalConvocationOpen = false;
	}
	function getStudentIdFromSelection(selection: string): number | null {
		if (!selection) return null;
		const id = selection.split(' - ')[0];
		return parseInt(id);
	}

	async function handleSaveConvocation() {
		const userId: number | null = getStudentIdFromSelection(selectedStuddent);
		const response = await fetch('/api/notifications/convocations', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ userId, reasonConvocation, createdBy: managerName })
		});
		if (response.ok){
			getConvocationManagement();
		}
		isModalConvocationOpen = false;
	}
	async function loadDataforChart(){
		const response = await fetch('api/absent/datachart',{
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({ promotionName: selectedPromotion, yearStart: '2024', yearEnd:'2025' })
		})
		const data = await response.json()
		statDataChart = data.stats;
		const pieData: ChartData<'pie', number[], string> = {
		labels: ['Absences justifiées', 'Absences non justifiées', 'Retards'],
		datasets: [
			{
			data: [
			statDataChart.absences_justifiees ?? 0,
				statDataChart.absences_non_justifiees ?? 0,
				statDataChart.total_retards ?? 0,
			],
			backgroundColor: ['#36A2EB', '#FF6384', '#FFCE56'],
			},
		],
		};

		const ctx = document.getElementById('myChart') as HTMLCanvasElement;
		new Chart(ctx, {
		type: 'pie',
		data: pieData,
		});
			}

	onMount(() => {
		getPromotionWithManagerId();
	});
</script>

<section class="min-h-screen bg-gray-50 p-6">
	<section class="mb-6">
		<p class="mb-2 font-semibold text-gray-700">Sélection de l'année</p>
		<div class="inline-block">
			<DropDown
				options={promotionsManager.map((promo) => promo.nom)}
				placeholder="Choisir une promotion"
				bind:selectedOption={selectedPromotion}
				on:change={handleChange}
			/>
		</div>
	</section>
	<section class="mb-6">
		<div
			class="flex flex-col items-center gap-6 rounded-xl bg-white p-6 shadow md:flex-row md:items-stretch"
		>
			<div class="flex-1">
				<h4 class="mb-4 text-lg font-bold text-gray-800">
					Vue d'ensemble - <span class="text-primary-600">{selectedPromotion}</span>
				</h4>
				<div class="grid grid-cols-2 gap-4 md:grid-cols-4">
					<div class="flex flex-col items-center rounded-lg bg-gray-100 p-4">
						<p class="text-2xl font-bold text-gray-900">{totalStudents}</p>
						<p class="text-xs text-gray-500">Étudiants total</p>
					</div>
					<div class="flex flex-col items-center rounded-lg bg-gray-100 p-4">
						<p class="text-2xl font-bold text-green-600">{attendanceRate}%</p>
						<p class="text-xs text-gray-500">Taux d'assiduité</p>
					</div>
					<div class="flex flex-col items-center rounded-lg bg-gray-100 p-4">
						<p class="text-2xl font-bold text-orange-500">{activeAlerts}</p>
						<p class="text-xs text-gray-500">Alertes actives</p>
					</div>
					<div class="flex flex-col items-center rounded-lg bg-gray-100 p-4">
						<p class="text-2xl font-bold text-blue-500">{convocations}</p>
						<p class="text-xs text-gray-500">Convocations</p>
					</div>
				</div>
			</div>
		</div>
	</section>

	<section class="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
		<div class="rounded-xl bg-white p-6 shadow">
			<p class="mb-4 font-semibold text-gray-700">Tableau de bord par groupe</p>
			<div class="space-y-2">
				{#each groupAttendanceData as group}
					<div class="flex items-center justify-between rounded-lg border bg-gray-50 px-3 py-2">
						<span class="font-medium text-gray-800">{group.groupName}</span>
						<span
							class="font-semibold {group.attendanceRate >= 90
								? 'text-green-600'
								: group.attendanceRate >= 80
									? 'text-yellow-500'
									: 'text-red-500'}">{group.attendanceRate}%</span
						>
					</div>
				{/each}
			</div>
		</div>
		<div class="flex flex-col items-center justify-center rounded-xl bg-white p-6 shadow">
			<p class="mb-2 font-semibold text-gray-700">Statistiques globales</p>
			<div
				class="mb-2 flex h-32 w-full items-center justify-center rounded-lg bg-linear-to-r from-indigo-400 to-purple-500 text-lg font-bold text-white"
			>
				Graphique d'assiduité
			</div>
			<div class="text-xs font-semibold text-green-700">
				Tendance annuelle <span class="ml-1">+2.3% vs année précédente</span>
			</div>
			<!--<canvas id="myChart" width="300" height="300" class="w-full h-64"></canvas>--->
		</div>
	</section>

	<section class="mb-6">
		<p class="mb-4 font-semibold text-gray-700">Alertes de décrochage</p>
		<div class="space-y-3">
			{#each paginatedAlerts as alert, i}
				<div
					class="flex items-center justify-between rounded-lg border p-4 {alert.typeAlert ===
					'CONVOCATION'
						? 'border-red-200 bg-red-50'
						: 'border-yellow-200 bg-yellow-50'}"
				>
					<div>
						<p
							class="font-semibold {alert.typeAlert === 'CONVOCATION'
								? 'text-red-700'
								: 'text-yellow-700'}"
						>
							{alert.name}
							{alert.lastName} - {alert.groupName}
						</p>
						<p class="text-xs text-gray-600">Motif: {alert.motif}</p>
					</div>
					<button
						class="rounded px-4 py-2 font-bold text-white {alert.typeAlert === 'CONVOCATION'
							? 'bg-red-500 hover:bg-red-600'
							: 'bg-yellow-500 hover:bg-yellow-600'}"
					>
						{alert.typeAlert}
					</button>
				</div>
			{/each}
		</div>
		{#if totalAlertsPages > 1}
			<div class="mt-4 flex items-center justify-center gap-2">
				<button
					on:click={() => (alertsPage = Math.max(1, alertsPage - 1))}
					disabled={alertsPage === 1}
					class="rounded px-3 py-1 text-sm {alertsPage === 1
						? 'cursor-not-allowed bg-gray-200 text-gray-500'
						: 'bg-gray-300 hover:bg-gray-400'}"
				>
					Précédent
				</button>
				<span class="text-sm font-medium">Page {alertsPage} / {totalAlertsPages}</span>
				<button
					on:click={() => (alertsPage = Math.min(totalAlertsPages, alertsPage + 1))}
					disabled={alertsPage === totalAlertsPages}
					class="rounded px-3 py-1 text-sm {alertsPage === totalAlertsPages
						? 'cursor-not-allowed bg-gray-200 text-gray-500'
						: 'bg-gray-300 hover:bg-gray-400'}"
				>
					Suivant
				</button>
			</div>
		{/if}
	</section>

	<section>
		<div class="mb-2 flex items-center justify-between">
			<p class="font-semibold text-gray-700">Liste des étudiants</p>
			<div class="flex items-center gap-2">
				<input
					type="text"
					placeholder="Rechercher..."
					class="focus:ring-primary-400 rounded border px-3 py-1 text-sm focus:ring-2 focus:outline-none"
					bind:value={searchTerm}
				/>
				<button
					class="bg-primary-600 hover:bg-primary-700 rounded p-2 text-white"
					aria-label="Rechercher"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-4 w-4"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
						><path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
						/></svg
					>
				</button>
			</div>
		</div>
		<div class="overflow-x-auto">
			<table class="min-w-full rounded-xl bg-white shadow">
				<thead>
					<tr class="bg-gray-100 text-xs text-gray-700 uppercase">
						<th class="px-4 py-2 text-left">Identifiant</th>
						<th class="px-4 py-2 text-left">Étudiant</th>
						<th class="px-4 py-2 text-left">Groupe</th>
						<th class="px-4 py-2 text-left">Assiduité</th>
						<th class="px-4 py-2 text-left">Retard</th>
						<th class="px-4 py-2 text-left">Statut</th>
					</tr>
				</thead>
				<tbody>
					{#each filteredStudents as student}
						<tr class="border-b last:border-none hover:bg-gray-50">
							<td>
								<span class="font-medium text-gray-800">{student.id}</span>
							</td>
							<td class="flex items-center gap-2 px-4 py-2">
								<span class="font-medium text-gray-800">{student.name} {student.lastName}</span>
							</td>
							<td class="px-4 py-2">{student.groupName}</td>
							<td
								class="px-4 py-2 {student.attendance >= 90
									? 'font-bold text-green-600'
									: student.attendance >= 80
										? 'font-bold text-yellow-500'
										: 'font-bold text-red-500'}">{student.attendance}%</td
							>
							<td class="px-4 py-2 text-xs text-gray-600"
								>Abs: {student.nbAbs} / Retard: {student.nbRetard}</td
							>
							<td class="px-4 py-2">
								<span
									class="rounded px-2 py-1 text-xs font-semibold {student.Statut === 'Régulier'
										? 'bg-green-100 text-green-700'
										: student.Statut === 'Alerte'
											? 'bg-yellow-100 text-yellow-700'
											: 'bg-red-100 text-red-700'}"
								>
									{student.Statut}
								</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
	<div class="grid grid-cols-2 gap-6 p-6">
		<section class="rounded-lg bg-white p-6 shadow-sm">
			<h4 class="mb-4 text-lg font-semibold">Historique des absences</h4>
			<div class="space-y-3">
				{#each paginatedAbsenceHistory as data}
					<div
						class="flex items-center justify-between rounded-lg border border-orange-100 bg-orange-50 p-4"
					>
						<div class="flex-1">
							<p class="font-medium text-gray-900">{data.date} - {data.cours}</p>
							<p class="text-sm text-gray-600">
								{data.nbAbsence} absents sur {data.totalStudent} étudiants
							</p>
						</div>
						<div class="ml-4">
							<p class="text-lg font-semibold text-orange-600">
								{Math.round((data.nbAbsence / data.totalStudent) * 100)}%
							</p>
						</div>
					</div>
				{/each}
			</div>
			{#if totalAbsenceHistoryPages > 1}
				<div class="mt-4 flex items-center justify-center gap-2">
					<button
						on:click={() => (absenceHistoryPage = Math.max(1, absenceHistoryPage - 1))}
						disabled={absenceHistoryPage === 1}
						class="rounded px-3 py-1 text-sm {absenceHistoryPage === 1
							? 'cursor-not-allowed bg-gray-200 text-gray-500'
							: 'bg-gray-300 hover:bg-gray-400'}"
					>
						Précédent
					</button>
					<span class="text-sm font-medium"
						>Page {absenceHistoryPage} / {totalAbsenceHistoryPages}</span
					>
					<button
						on:click={() =>
							(absenceHistoryPage = Math.min(totalAbsenceHistoryPages, absenceHistoryPage + 1))}
						disabled={absenceHistoryPage === totalAbsenceHistoryPages}
						class="rounded px-3 py-1 text-sm {absenceHistoryPage === totalAbsenceHistoryPages
							? 'cursor-not-allowed bg-gray-200 text-gray-500'
							: 'bg-gray-300 hover:bg-gray-400'}"
					>
						Suivant
					</button>
				</div>
			{/if}
		</section>
		<section class="rounded-lg bg-white p-6 shadow-sm">
			<h4 class="mb-4 text-lg font-semibold">Gestion des convocations</h4>
			<div class="mb-4 space-y-3">
				{#each paginatedConvocations as convocation}
					<div
						class="flex items-center justify-between rounded-lg p-4 {convocation.state ===
						'En attente'
							? 'border border-yellow-200 bg-yellow-50'
							: 'border border-green-200 bg-green-50'}"
					>
						<div class="flex-1">
							<p class="font-medium text-gray-900">{convocation.name} {convocation.lastName}</p>
							<p class="text-sm text-gray-600">{convocation.send} - {convocation.date}</p>
						</div>
						<div class="ml-4">
							<span
								class="rounded px-3 py-1 text-sm font-medium {convocation.state === 'En attente'
									? 'bg-yellow-200 text-yellow-800'
									: 'bg-green-200 text-green-800'}"
							>
								{convocation.state}
							</span>
						</div>
					</div>
				{/each}
			</div>
			{#if totalConvocationsPages > 1}
				<div class="mb-4 flex items-center justify-center gap-2">
					<button
						on:click={() => (convocationsPage = Math.max(1, convocationsPage - 1))}
						disabled={convocationsPage === 1}
						class="rounded px-3 py-1 text-sm {convocationsPage === 1
							? 'cursor-not-allowed bg-gray-200 text-gray-500'
							: 'bg-gray-300 hover:bg-gray-400'}"
					>
						Précédent
					</button>
					<span class="text-sm font-medium">Page {convocationsPage} / {totalConvocationsPages}</span
					>
					<button
						on:click={() =>
							(convocationsPage = Math.min(totalConvocationsPages, convocationsPage + 1))}
						disabled={convocationsPage === totalConvocationsPages}
						class="rounded px-3 py-1 text-sm {convocationsPage === totalConvocationsPages
							? 'cursor-not-allowed bg-gray-200 text-gray-500'
							: 'bg-gray-300 hover:bg-gray-400'}"
					>
						Suivant
					</button>
				</div>
			{/if}
			<button
				on:click={addConvocation}
				class="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-medium text-white transition-colors hover:bg-blue-700"
			>
				<span class="text-xl">+</span>
				Nouvelle convocation
			</button>
		</section>
	</div>
</section>
<Modal
	openModal={isModalConvocationOpen}
	onClose={handleClose}
	onSave={handleSaveConvocation}
	title="Créer une nouvelle convocation"
>
	<div class="flex flex-col gap-4">
	
		
			<label for="iduser" class="text-sm font-medium text-gray-700">Identifiant de l'étudiant</label
			>
		<DropDown
					options={studentsList.map(
						(student) => `${student.id} - ${student.name} ${student.lastName}`
					)}
					placeholder="Choisir un étudiant"
					bind:selectedOption={selectedStuddent}
				/>

		<div class="flex flex-col gap-1.5">
			<label for="reason" class="text-sm font-medium text-gray-700">Raison de la convocation</label>
			<input
				id="reason"
				type="text"
				bind:value={reasonConvocation}
				placeholder="*"
				class="rounded-md border border-gray-300 px-3 py-2 transition-shadow focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
			/>
		</div>
	</div>
</Modal>
