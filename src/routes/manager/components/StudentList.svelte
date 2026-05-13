<script lang="ts">
	import { promotionStore } from '$lib/store/promotionStore';
	import type { studentList } from '$lib/models/studentList';
	import Table from '$lib/components/Table.svelte';
	import type { TableColumn, TableRow } from '$lib/types/table';

	let selectedPromotion: string = '';
	let studentsList: studentList[] = [];
	let searchTerm: string = '';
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
	/**
	 * Fetches the list of students for the selected promotion group and updates the component state with the retrieved data.
	 * @return {Promise<void>} A promise that resolves when the student list has been successfully fetched and the component state has been updated.
	 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
	 */
	async function getStudentListByPromotion(): Promise<void> {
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

	const studentsColumns = [
		{ key: 'id', label: 'Identifiant', align: 'left' },
		{ key: 'name', label: 'Étudiant', align: 'left' },
		{ key: 'groupName', label: 'Groupe', align: 'left' },
		{ key: 'attendance', label: 'Assiduité', align: 'left' },
		{ key: 'nbAbs', label: 'Retard', align: 'left' },
		{ key: 'Statut', label: 'Statut', align: 'left' }
	] satisfies TableColumn<studentList>[];
	/**
	 *
	 * @param row
	 * @param column
	 * @param value
	 * @param index
	 */
	const cellRenderer = (row: TableRow, column: TableColumn, value: unknown): string => {
		const typedRow = row as studentList;

		if (column.key === 'id') {
			return `<span class="font-medium text-gray-800">${typedRow.id}</span>`;
		}
		if (column.key === 'name') {
			return `<span class="font-medium text-gray-800">${typedRow.name} ${typedRow.lastName}</span>`;
		}
		if (column.key === 'groupName') {
			return `<span>${typedRow.groupName}</span>`;
		}
		if (column.key === 'attendance') {
			const attendanceClass =
				typedRow.attendance >= 90
					? 'font-bold text-green-600'
					: typedRow.attendance >= 80
						? 'font-bold text-yellow-500'
						: 'font-bold text-red-500';
			return `<span class="${attendanceClass}">${typedRow.attendance}%</span>`;
		}
		if (column.key === 'nbAbs') {
			return `<span class="text-xs text-gray-600">Abs: ${typedRow.nbAbs} / Retard: ${typedRow.nbRetard}</span>`;
		}
		if (column.key === 'Statut') {
			const statusClass =
				typedRow.Statut === 'Régulier'
					? 'bg-green-100 text-green-700'
					: typedRow.Statut === 'Alerte'
						? 'bg-yellow-100 text-yellow-700'
						: 'bg-red-100 text-red-700';
			return `<span class="rounded px-2 py-1 text-xs font-semibold ${statusClass}">${typedRow.Statut}</span>`;
		}
		return `<span>${value ?? '-'}</span>`;
	};
</script>

<section>
	<div class="mb-2 flex items-center justify-between">
		<p class="font-semibold text-gray-700">Liste des étudiants</p>
		<div class="flex items-center gap-2">
			<div class="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 shadow-sm transition focus-within:border-blue-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100">
				<div class="flex items-center gap-2">
					<svg class="h-4 w-4 shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M21 21l-4.35-4.35m1.1-5.15a7 7 0 11-14 0 7 7 0 0114 0z"
						/>
					</svg>
					<input
						type="text"
						placeholder="Rechercher un étudiant..."
						class="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
						bind:value={searchTerm}
					/>
				</div>
			</div>
		</div>
	</div>
	<div class="overflow-x-auto rounded-xl bg-white shadow">
		<Table
			columns={studentsColumns}
			rows={paginatedStudents}
			caption="Liste des étudiants"
			{cellRenderer}
			emptyMessage="Aucun étudiant trouvé"
		/>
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
