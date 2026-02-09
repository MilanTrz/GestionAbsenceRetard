<script lang="ts">
	import { promotionStore } from '$lib/store/promotionStore';
	import type { studentList } from '$lib/models/studentList';

	let selectedPromotion: string = '';
	let studentsList: studentList[] = [];
	let searchTerm = '';
	let currentPage: number = 1;
	let studentsPerPage: number = 10;

	$: selectedPromotion = $promotionStore.promotionName;

	$: filteredStudents = studentsList.filter((student) => {
		if (!searchTerm) return true;
		const search = searchTerm.toLowerCase();
		return (
			student.name.toLowerCase().includes(search) ||
			student.lastName.toLowerCase().includes(search) ||
			student.groupName.toLowerCase().includes(search)
		);
	});

	$: paginatedStudents = filteredStudents.slice(
		(currentPage - 1) * studentsPerPage,
		currentPage * studentsPerPage
	);
	$: totalPages = Math.ceil(filteredStudents.length / studentsPerPage);

	$: if (selectedPromotion) {
		getStudentListByPromotion();
	}

	async function getStudentListByPromotion() {
		try {
			const response = await fetch('/api/managers/students', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ promotionName: selectedPromotion })
			});
			const data = await response.json();
			studentsList = data.studentList ?? [];
			currentPage = 1;
		} catch (error) {
			console.error('Error fetching student list by promotion:', error);
		}
	}
</script>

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
				{#each paginatedStudents as student}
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
	{#if totalPages > 1}
		<div class="mt-4 flex items-center justify-center gap-2">
			<button
				on:click={() => (currentPage = Math.max(1, currentPage - 1))}
				disabled={currentPage === 1}
				class="rounded px-3 py-1 text-sm {currentPage === 1
					? 'cursor-not-allowed bg-gray-200 text-gray-500'
					: 'bg-gray-300 hover:bg-gray-400'}"
			>
				Précédent
			</button>
			<span class="text-sm font-medium">Page {currentPage} / {totalPages}</span>
			<button
				on:click={() => (currentPage = Math.min(totalPages, currentPage + 1))}
				disabled={currentPage === totalPages}
				class="rounded px-3 py-1 text-sm {currentPage === totalPages
					? 'cursor-not-allowed bg-gray-200 text-gray-500'
					: 'bg-gray-300 hover:bg-gray-400'}"
			>
				Suivant
			</button>
		</div>
	{/if}
</section>
