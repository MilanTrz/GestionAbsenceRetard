<script lang="ts">
	import Modal from '$lib/components/modal.svelte';
	import StudentSearchBar from '$lib/components/secretary/StudentSearchBar.svelte';

	type EventOption = {
		id: string;
		summary: string;
		start: string;
		end: string;
		location?: string | null;
	};

	type SelectedStudent = {
		idEtudiant: string;
		name: string;
		classe?: string;
	};

	const dayMs = 24 * 60 * 60 * 1000;

	let selectedStudent: SelectedStudent | null = null;
	let modalOpen = false;
	let selectedType: 'absence' | 'retard' = 'absence';
	let weekEvents: EventOption[] = [];
	let selectedEventId = '';
	let loadingWeek = false;
	let loadingSubmit = false;
	let errorMsg = '';
	let successMsg = '';
	let currentWeekStartMs = getMondayMs(Date.now());

	function getMondayMs(timestamp: number) {
		const date = new Date(timestamp);
		const day = date.getDay();
		const diff = date.getDate() - day + (day === 0 ? -6 : 1);
		const monday = new Date(date);

		monday.setDate(diff);
		monday.setHours(0, 0, 0, 0);

		return monday.getTime();
	}

	function addDaysMs(timestamp: number, days: number) {
		return timestamp + days * dayMs;
	}

	function isSameDay(a: Date, b: Date) {
		return (
			a.getFullYear() === b.getFullYear() &&
			a.getMonth() === b.getMonth() &&
			a.getDate() === b.getDate()
		);
	}

	function selectEvent(id: string) {
		selectedEventId = id;
	}

	function onSelectStudent(event: CustomEvent<SelectedStudent>) {
		selectedStudent = event.detail;
		weekEvents = [];
		selectedEventId = '';
		errorMsg = '';
		successMsg = '';
	}

	function openModal(type: 'absence' | 'retard') {
		if (!selectedStudent) return;

		selectedType = type;
		selectedEventId = '';
		errorMsg = '';
		successMsg = '';
		modalOpen = true;
		void loadWeek();
	}

	function closeModal() {
		modalOpen = false;
	}

	function nextWeek() {
		currentWeekStartMs = addDaysMs(currentWeekStartMs, 7);
		void loadWeek();
	}

	function prevWeek() {
		currentWeekStartMs = addDaysMs(currentWeekStartMs, -7);
		void loadWeek();
	}

	async function loadWeek() {
		if (!selectedStudent?.classe) {
			weekEvents = [];
			return;
		}

		loadingWeek = true;

		try {
			const res = await fetch(
				`/api/edt/${selectedStudent.classe}/week?start=${new Date(currentWeekStartMs).toISOString()}`
			);

			const data = await res.json();
			weekEvents = data.events ?? [];
		} catch (error) {
			console.error(error);
			weekEvents = [];
		} finally {
			loadingWeek = false;
		}
	}

	$: weekDays = Array.from({ length: 5 }, (_, index) => {
		const day = new Date(addDaysMs(currentWeekStartMs, index));

		return {
			date: day,
			events: weekEvents.filter((event) => isSameDay(new Date(event.start), day))
		};
	});

	async function submit() {
		errorMsg = '';
		successMsg = '';

		if (!selectedStudent) return;

		if (selectedType === 'absence' && !selectedEventId) {
			errorMsg = 'Sélectionne un cours';
			return;
		}

		if (selectedType === 'retard' && !selectedEventId) {
			errorMsg = 'Sélectionne un cours';
			return;
		}

		loadingSubmit = true;

		try {
			const eventOption = weekEvents.find((event) => event.id === selectedEventId);

			if (!eventOption) {
				errorMsg = 'Cours invalide';
				return;
			}

			const body =
				selectedType === 'absence'
					? {
						action: 'createAbsence',
						studentId: selectedStudent.idEtudiant,
						debutAbsence: new Date(eventOption.start).toISOString().slice(0, 19).replace('T', ' '),
						finAbsence: new Date(eventOption.end).toISOString().slice(0, 19).replace('T', ' '),
						motif: ''
					}
					: {
						action: 'createRetard',
						studentId: selectedStudent.idEtudiant,
						event: eventOption,
						motif: ''
					};

			const res = await fetch('/secretary', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(body)
			});

			if (!res.ok) {
				errorMsg = 'Erreur serveur';
				return;
			}

			successMsg = selectedType === 'absence' ? 'Absence enregistrée' : 'Retard enregistré';
			modalOpen = false;
		} catch (error) {
			console.error(error);
			errorMsg = 'Erreur serveur';
		} finally {
			loadingSubmit = false;
		}
	}
</script>

<section class="space-y-4 rounded-2xl border bg-white p-6 shadow-sm">
	<StudentSearchBar on:selectStudent={onSelectStudent} />

	{#if selectedStudent}
		<div class="text-sm text-slate-700">
			Étudiant : <b>{selectedStudent.name}</b>
		</div>

		<div class="flex gap-3 pt-2">
			<button class="rounded bg-red-500 px-3 py-2 text-white" on:click={() => openModal('absence')}>
				Déclarer absence
			</button>

			<button
				class="rounded bg-orange-500 px-3 py-2 text-white"
				on:click={() => openModal('retard')}
			>
				Déclarer retard
			</button>
		</div>
	{/if}

	{#if errorMsg}
		<p class="text-sm text-red-600">{errorMsg}</p>
	{/if}

	{#if successMsg}
		<p class="text-sm text-emerald-600">{successMsg}</p>
	{/if}
</section>

{#if modalOpen}
	<Modal
		openModal={modalOpen}
		onClose={closeModal}
		onSave={submit}
		title={selectedType === 'absence' ? 'Déclarer une absence' : 'Déclarer un retard'}
		showActions={true}
	>
		<div class="flex h-[80vh] w-[90vw] max-w-6xl flex-col space-y-4 p-4">
			<h2 class="text-lg font-semibold">
				{selectedType === 'absence' ? 'Absence' : 'Retard'}
			</h2>

			<div class="flex items-center justify-between">
				<button class="rounded border px-2 py-1" on:click={prevWeek}>←</button>

				<div class="text-sm font-medium">
					Semaine du {new Date(currentWeekStartMs).toLocaleDateString('fr-FR')}
				</div>

				<button class="rounded border px-2 py-1" on:click={nextWeek}>→</button>
			</div>

			{#if loadingWeek}
				<p>Chargement...</p>
			{:else}
				<div class="grid max-h-96 grid-cols-5 gap-2 overflow-auto">
					{#each weekDays as day (day.date.getTime())}
						<div class="min-h-50 rounded border p-2">
							<div class="mb-2 text-xs font-semibold">
								{day.date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' })}
							</div>

							<div class="space-y-2">
								{#each day.events as event (event.id)}
									<button
										class:bg-indigo-100={selectedEventId === event.id}
										class="w-full rounded border p-2 text-left text-xs"
										on:click={() => selectEvent(event.id)}
									>
										<div class="font-medium">{event.summary}</div>
										<div class="text-[10px] text-slate-500">
											{new Date(event.start).toLocaleTimeString('fr-FR', {
												hour: '2-digit',
												minute: '2-digit'
											})}
											→
											{new Date(event.end).toLocaleTimeString('fr-FR', {
												hour: '2-digit',
												minute: '2-digit'
											})}
										</div>
									</button>
								{/each}

								{#if day.events.length === 0}
									<p class="text-xs text-slate-400">Aucun cours</p>
								{/if}
							</div>
						</div>
					{/each}
				</div>
			{/if}

			{#if loadingSubmit}
				<p class="text-sm text-slate-500">Enregistrement...</p>
			{/if}
		</div>
	</Modal>
{/if}