<script lang="ts">
	import StudentSearchBar from '$lib/components/secretary/StudentSearchBar.svelte';
	import Modal from '$lib/components/modal.svelte';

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

	let selectedStudent: SelectedStudent | null = null;

	let modalOpen = false;
	let selectedType: 'absence' | 'retard' = 'absence';

	let weekEvents: EventOption[] = [];
	let selectedEventId = '';

	let loadingWeek = false;
	let loadingSubmit = false;

	let errorMsg = '';
	let successMsg = '';

	let currentWeekStart: Date = getMonday(new Date());

	function getMonday(date: Date) {
		const d = new Date(date);
		const day = d.getDay();
		const diff = d.getDate() - day + (day === 0 ? -6 : 1);
		return new Date(d.setDate(diff));
	}

	function addDays(date: Date, days: number) {
		const d = new Date(date);
		d.setDate(d.getDate() + days);
		return d;
	}

	function nextWeek() {
		currentWeekStart = addDays(currentWeekStart, 7);
		loadWeek();
	}

	function prevWeek() {
		currentWeekStart = addDays(currentWeekStart, -7);
		loadWeek();
	}

	function isSameDay(a: Date, b: Date) {
		return (
			a.getFullYear() === b.getFullYear() &&
			a.getMonth() === b.getMonth() &&
			a.getDate() === b.getDate()
		);
	}

	function onSelectStudent(e: CustomEvent<any>) {
		selectedStudent = e.detail;
	}

	function openModal(type: 'absence' | 'retard') {
		if (!selectedStudent) return;

		selectedType = type;
		selectedEventId = '';
		modalOpen = true;

		loadWeek();
	}

	function closeModal() {
		modalOpen = false;
	}

	async function loadWeek() {
		if (!selectedStudent) return;

		loadingWeek = true;

		try {
			const res = await fetch(
				`/api/edt/${selectedStudent.classe}/week?start=${currentWeekStart.toISOString()}`
			);

			const data = await res.json();
			weekEvents = data.events ?? [];
		} finally {
			loadingWeek = false;
		}
	}

	// groupement semaine
	$: weekDays = Array.from({ length: 5 }).map((_, i) => {
		const day = addDays(currentWeekStart, i);

		return {
			date: day,
			events: weekEvents.filter(e => isSameDay(new Date(e.start), day))
		};
	});

	function selectEvent(id: string) {
		selectedEventId = id;
	}

	async function submit() {
		errorMsg = '';
		successMsg = '';

		if (!selectedStudent) return;

		if (selectedType === 'absence' && !selectedEventId) {
			errorMsg = 'Sélectionne un cours';
			return;
		}

		loadingSubmit = true;

		try {
			if (selectedType === 'absence') {
				const ev = weekEvents.find(e => e.id === selectedEventId);

				if (!ev) {
					errorMsg = 'Cours invalide';
					return;
				}

				const res = await fetch('/secretary', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						action: 'createAbsence',
						studentId: selectedStudent.idEtudiant,
						debutAbsence: new Date(ev.start).toISOString().slice(0, 19).replace('T', ' '),
						finAbsence: new Date(ev.end).toISOString().slice(0, 19).replace('T', ' '),
						motif: ''
					})
				});

				if (!res.ok) {
					errorMsg = 'Erreur serveur';
					return;
				}

				successMsg = 'Absence enregistrée';
				modalOpen = false;
			}


			if (selectedType === 'retard') {
			const ev = weekEvents.find((e) => e.id === selectedEventId);

			if (!ev) {
				errorMsg = 'Cours invalide';
				return;
			}

			const res = await fetch('/secretary', {
				
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
				action: 'createRetard',
				studentId: selectedStudent.idEtudiant,
				event: ev,
				motif: ''
				})
			});

			if (!res.ok) {
				errorMsg = 'Erreur serveur';
				return;
			}

			successMsg = 'Retard enregistré';
			modalOpen = false;
		}
		} finally {
			loadingSubmit = false;
		}
	}
</script>

<section class="rounded-2xl border bg-white p-6 shadow-sm space-y-4">

	<StudentSearchBar on:selectStudent={onSelectStudent} />

	{#if selectedStudent}
		<div class="text-sm text-slate-700">
			Étudiant : <b>{selectedStudent.name}</b>
		</div>

		<div class="flex gap-3 pt-2">
			<button
				class="bg-red-500 text-white px-3 py-2 rounded"
				on:click={() => openModal('absence')}
			>
				Déclarer absence
			</button>

			<button
				class="bg-orange-500 text-white px-3 py-2 rounded"
				on:click={() => openModal('retard')}
			>
				Déclarer retard
			</button>
		</div>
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
	<div class="w-[90vw] max-w-6xl h-[80vh] flex flex-col p-4 space-y-4">
	<h2 class="text-lg font-semibold">
		{selectedType === 'absence' ? 'Absence' : 'Retard'}
	</h2>

	<div class="flex items-center justify-between">
		<button class="border px-2 py-1 rounded" on:click={prevWeek}>
			←
		</button>

		<div class="text-sm font-medium">
			Semaine du {currentWeekStart.toLocaleDateString('fr-FR')}
		</div>

		<button class="border px-2 py-1 rounded" on:click={nextWeek}>
			→
		</button>
	</div>

	{#if loadingWeek}
		<p>Chargement...</p>
	{:else}
		<div class="grid grid-cols-5 gap-2 max-h-96 overflow-auto">

			{#each weekDays as day}
				<div class="border rounded p-2 min-h-[200px]">
	<div class="space-y-5 p-6">
		{#if errorMsg}
			<div class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
				{errorMsg}
			</div>
		{/if}

		{#if successMsg}
			<div class="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
				{successMsg}
			</div>
		{/if}

					<div class="text-xs font-semibold mb-2">
						{day.date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' })}
					</div>

					<div class="space-y-2">
						{#each day.events as ev}
							<button
								class="w-full text-left p-2 border rounded text-xs"
								class:bg-indigo-100={selectedEventId === ev.id}
								on:click={() => selectEvent(ev.id)}
							>
								<div class="font-medium">{ev.summary}</div>
								<div class="text-[10px] text-slate-500">
									{new Date(ev.start).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
									→
									{new Date(ev.end).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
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

</div>
	</Modal>
{/if}