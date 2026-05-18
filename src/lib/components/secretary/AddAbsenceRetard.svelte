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
		loadingWeek = true;

		try {
			const res = await fetch(`/api/edt/${selectedStudent?.classe}/week`);
			const data = await res.json();
			weekEvents = data.events ?? [];
		} finally {
			loadingWeek = false;
		}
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
				const ev = weekEvents.find((e) => e.id === selectedEventId);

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
	<Modal openModal={modalOpen} onClose={closeModal}>
		<div class="p-4 space-y-4">

			<h2 class="text-lg font-semibold">
				{selectedType === 'absence' ? 'Absence' : 'Retard'}
			</h2>

			{#if loadingWeek}
				<p>Chargement...</p>
			{:else}
				<div class="space-y-2 max-h-96 overflow-auto">

					{#each weekEvents as ev}
						<button
							class="w-full text-left p-3 border rounded"
							class:bg-indigo-100={selectedEventId === ev.id}
							on:click={() => (selectedEventId = ev.id)}
						>
							<div class="font-medium">{ev.summary}</div>
							<div class="text-xs text-slate-500">
								{new Date(ev.start).toLocaleString()} → {new Date(ev.end).toLocaleString()}
							</div>
						</button>
					{/each}

				</div>
			{/if}

			<div class="flex justify-end gap-2">
				<button on:click={closeModal}>Annuler</button>
				<button on:click={submit} class="bg-green-600 text-white px-3 py-2 rounded">
					Valider
				</button>
			</div>

		</div>
	</Modal>
{/if}