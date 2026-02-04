<script lang="ts">
	import { promotionStore } from '$lib/store/promotionStore';

	let selectedPromotion: string = '';
	let absenceHistory: { date: string; cours: string; nbAbsence: number; totalStudent: number }[] =
		[];
	let absenceFilter: string = 'global';

	let absenceHistoryPage: number = 1;
	let absenceHistoryPerPage: number = 3;

	$: selectedPromotion = $promotionStore;

	$: academicBounds = getAcademicBounds(absenceHistory);
	$: filteredAbsenceHistory = absenceHistory.filter((item) => {
		if (absenceFilter === 'global') {
			return true;
		}
		const info = getAcademicInfo(item.date, academicBounds.minStartYear);
		if (!info) {
			return false;
		}
		if (absenceFilter.startsWith('year-')) {
			const yearIndex = Number(absenceFilter.replace('year-', ''));
			return info.yearIndex === yearIndex;
		}
		if (absenceFilter.startsWith('semester-')) {
			const semesterIndex = Number(absenceFilter.replace('semester-', ''));
			return info.semesterIndex === semesterIndex;
		}
		return true;
	});
	$: paginatedAbsenceHistory = filteredAbsenceHistory.slice(
		(absenceHistoryPage - 1) * absenceHistoryPerPage,
		absenceHistoryPage * absenceHistoryPerPage
	);
	$: totalAbsenceHistoryPages = Math.ceil(filteredAbsenceHistory.length / absenceHistoryPerPage);

	$: if (selectedPromotion) {
		getMissingHistory();
	}

	async function getMissingHistory() {
		try {
			const response = await fetch('/api/managers/missingHistory', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ promotionName: selectedPromotion })
			});
			const data = await response.json();
			absenceHistory = data.absenceHistory ?? [];
			absenceHistoryPage = 1;
		} catch (error) {
			console.error('Error fetching student list by promotion:', error);
		}
	}

	function parseDate(dateString: string): Date | null {
		const direct = new Date(dateString);
		if (!Number.isNaN(direct.getTime())) {
			return direct;
		}
		const parts = dateString.split(/[\/.\-]/).map((part) => Number(part));
		if (parts.length < 3 || parts.some((value) => Number.isNaN(value))) {
			return null;
		}
		const [first, second, third] = parts;
		if (first > 31) {
			return new Date(first, second - 1, third);
		}
		return new Date(third, second - 1, first);
	}

	function getAcademicStartYear(date: Date): number {
		return date.getMonth() >= 8 ? date.getFullYear() : date.getFullYear() - 1;
	}

	function getAcademicBounds(data: { date: string }[]): {
		minStartYear: number;
		maxStartYear: number;
		totalYears: number;
		totalSemesters: number;
	} {
		const parsedEntries = data
			.map((entry) => ({ entry, parsedDate: parseDate(entry.date) }))
			.filter((item) => item.parsedDate !== null) as {
			entry: { date: string };
			parsedDate: Date;
		}[];

		let minStartYear = Number.POSITIVE_INFINITY;
		let maxStartYear = Number.NEGATIVE_INFINITY;
		for (const item of parsedEntries) {
			const startYear = getAcademicStartYear(item.parsedDate);
			minStartYear = Math.min(minStartYear, startYear);
			maxStartYear = Math.max(maxStartYear, startYear);
		}
		if (!Number.isFinite(minStartYear) || !Number.isFinite(maxStartYear)) {
			const today = new Date();
			minStartYear = getAcademicStartYear(today);
			maxStartYear = minStartYear;
		}

		let maxSemesterIndex = 1;
		for (const item of parsedEntries) {
			const info = getAcademicInfo(item.entry.date, minStartYear);
			if (!info) {
				continue;
			}
			maxSemesterIndex = Math.max(maxSemesterIndex, info.semesterIndex);
		}
		const totalSemesters = Math.min(6, maxSemesterIndex);
		const totalYears = Math.min(3, Math.ceil(totalSemesters / 2));
		return {
			minStartYear,
			maxStartYear,
			totalYears,
			totalSemesters
		};
	}

	function getAcademicInfo(
		dateString: string,
		minStartYear: number
	): { yearIndex: number; semesterIndex: number } | null {
		const parsedDate = parseDate(dateString);
		if (!parsedDate) {
			return null;
		}
		const month = parsedDate.getMonth();
		const isFirstSemester = month >= 8 || month <= 1;
		const startYear = getAcademicStartYear(parsedDate);
		const yearIndex = startYear - minStartYear + 1;
		const semesterIndex = (yearIndex - 1) * 2 + (isFirstSemester ? 1 : 2);
		return {
			yearIndex,
			semesterIndex: Math.min(6, semesterIndex)
		};
	}
</script>

<section class="rounded-lg bg-white p-6 shadow-sm">
	<h4 class="mb-4 text-lg font-semibold">Historique des absences</h4>
	<div class="mb-4 flex flex-wrap items-center gap-3">
		<label class="text-sm font-medium text-gray-700" for="absence-filter"> Filtrer </label>
		<select
			id="absence-filter"
			class="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm"
			bind:value={absenceFilter}
			on:change={() => (absenceHistoryPage = 1)}
		>
			<option value="global">Global</option>
			{#each Array.from({ length: academicBounds.totalYears }, (_, index) => index + 1) as year}
				<option value={`year-${year}`}>Année {year}</option>
			{/each}
			{#each Array.from({ length: academicBounds.totalSemesters }, (_, index) => index + 1) as semester}
				<option value={`semester-${semester}`}>Semestre {semester}</option>
			{/each}
		</select>
	</div>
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
			<span class="text-sm font-medium">Page {absenceHistoryPage} / {totalAbsenceHistoryPages}</span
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
