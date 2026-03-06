<script lang="ts">
	import { promotionStore } from '$lib/store/promotionStore';

	let selectedPromotion: string = '';
	let absenceHistory: { date: string; cours: string; nbAbsence: number; totalStudent: number }[] =
		[];
	let selectedYear: number | null = null;
	let selectedSemester: number | null = null;

	let absenceHistoryPage: number = 1;
	let absenceHistoryPerPage: number = 3;

	$: selectedPromotion = $promotionStore.promotionName;

	$: academicBounds = getAcademicBounds(absenceHistory);
	$: filteredAbsenceHistory = absenceHistory.filter((item) => {
		const info = getAcademicInfo(item.date, academicBounds.minStartYear);
		if (!info) {
			return false;
		}
		if (selectedYear !== null && info.yearIndex !== selectedYear) {
			return false;
		}
		if (selectedSemester !== null && info.semesterIndex !== selectedSemester) {
			return false;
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
	/**
	 * Fetches the absence history for the selected promotion and updates the component state.
	 * This function sends a POST request to the server with the selected promotion name and expects a response containing the absence history data. 
	 * @returns {Promise<void>} A promise that resolves when the absence history has been successfully fetched and the component state has been updated.
	 * @throws {Error} Throws an error if there is an issue with the network request or if the response cannot be parsed as JSON.
	 */

	async function getMissingHistory(): Promise<void> {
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
	/**
	 * Parses a date string and returns a Date object if valid, otherwise returns null.
	 * @param {string} dateString - The date string to parse.
	 * @returns {Date | null} The parsed Date object or null if the date string is invalid.
	 */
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
	/**
	 * Formats a date string for display in the format "dd/MM/yyyy". If the input date string cannot be parsed, it returns the original string.
	 * @param {string} dateString - The date string to format.
	 * @returns {string} The formatted date string or the original string if parsing fails.
	 */
	function formatDisplayDate(dateString: string): string {
		const parsed = parseDate(dateString);
		if (!parsed) {
			return dateString;
		}
		return new Intl.DateTimeFormat('fr-FR', {
			day: '2-digit',
			month: '2-digit',
			year: 'numeric'
		}).format(parsed);
	}
	/**
	 * Calculates the academic start year based on the given date. 
	 * @param {Date} date - The date for which to calculate the academic start year
	 * @param date
	 * @return {number} The academic start year corresponding to the given date.
	 */
	function getAcademicStartYear(date: Date): number {
		return date.getMonth() >= 8 ? date.getFullYear() : date.getFullYear() - 1;
	}
	/**
	 * Determines the academic bounds (minimum and maximum start years, total years, and total semesters) based on the provided absence history data.
	 * @param data - An array of objects containing date strings representing absence history entries.
	 * @returns {Object} An object containing the academic bounds, including minStartYear, maxStartYear, totalYears, and totalSemesters.
	 */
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
	/**
	 * Extracts academic information (year index and semester index) from a given date string based on the minimum start year.
	 * @param dateString - The date string to analyze, expected in a format that can be parsed into a Date object.
	 * @param minStartYear - The minimum academic start year used as a reference for calculating the year index.
	 * @returns An object containing the year index and semester index, or null if the date string cannot be parsed.
	 */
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
	<div class="mb-4 flex flex-col gap-3">
		<div class="flex flex-wrap items-center gap-2">
			<span class="text-sm font-medium text-gray-700">Année</span>
			<button
				class="rounded-md border px-3 py-1 text-sm transition {selectedYear === null
					? 'border-blue-500 bg-blue-50 text-blue-700'
					: 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'}"
				on:click={() => {
					selectedYear = null;
					absenceHistoryPage = 1;
				}}
			>
				Toutes
			</button>
			{#each Array.from({ length: academicBounds.totalYears }, (_, index) => index + 1) as year}
				{@const yearStart = academicBounds.minStartYear + year - 1}
				<button
					class="rounded-md border px-3 py-1 text-sm transition {selectedYear === year
						? 'border-blue-500 bg-blue-50 text-blue-700'
						: 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'}"
					on:click={() => {
						selectedYear = year;
						absenceHistoryPage = 1;
					}}
				>
					{yearStart}-{yearStart + 1}
				</button>
			{/each}
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<span class="text-sm font-medium text-gray-700">Semestre</span>
			<button
				class="rounded-md border px-3 py-1 text-sm transition {selectedSemester === null
					? 'border-blue-500 bg-blue-50 text-blue-700'
					: 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'}"
				on:click={() => {
					selectedSemester = null;
					absenceHistoryPage = 1;
				}}
			>
				Tous
			</button>
			{#each Array.from({ length: academicBounds.totalSemesters }, (_, index) => index + 1) as semester}
				<button
					class="rounded-md border px-3 py-1 text-sm transition {selectedSemester === semester
						? 'border-blue-500 bg-blue-50 text-blue-700'
						: 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'}"
					on:click={() => {
						selectedSemester = semester;
						absenceHistoryPage = 1;
					}}
				>
					Semestre {semester}
				</button>
			{/each}
		</div>
	</div>
	<div class="space-y-3">
		{#each paginatedAbsenceHistory as data}
			<div
				class="flex items-center justify-between rounded-lg border border-orange-100 bg-orange-50 p-4"
			>
				<div class="flex-1">
					<p class="font-medium text-gray-900">
						{formatDisplayDate(data.date)} - {data.cours}
					</p>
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
