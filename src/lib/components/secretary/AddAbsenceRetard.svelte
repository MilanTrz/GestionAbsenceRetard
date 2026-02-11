<script lang="ts">
	import StudentSearchBar from '$lib/components/secretary/StudentSearchBar.svelte';

	type SeanceOption = {
		idSeance: string;
		cours: string;
		date: string;
		heureDebut: string;
		heureFin: string;
	};

	type SelectedStudent = {
		idEtudiant: string;
		name: string;
		classe?: string;
	};

	let selectedStudent: SelectedStudent | null = null;
	let selectedType: 'absence' | 'retard' = 'absence';

	let date = '';
	let heureDebut = '';
	let heureFin = '';
	let seanceId = '';
	let seances: SeanceOption[] = [];

	let commentaire = '';

	let loadingSeances = false;
	let loadingSubmit = false;

	let errorMsg = '';
	let successMsg = '';

	function onSelectStudent(e: CustomEvent<{ idEtudiant: string; name: string; classe?: string }>) {
		selectedStudent = {
			idEtudiant: e.detail.idEtudiant,
			name: e.detail.name,
			classe: e.detail.classe
		};

		successMsg = '';
		errorMsg = '';
		seanceId = '';
		seances = [];

		if (selectedType === 'retard' && date) {
			loadSeances();
		}
	}

	async function loadSeances() {
		if (!selectedStudent || !date) {
			seances = [];
			seanceId = '';
			return;
		}

		loadingSeances = true;
		errorMsg = '';
		seances = [];
		seanceId = '';

		try {
			const payload = {
				action: 'seancesForStudentDate',
				studentId: selectedStudent.idEtudiant,
				date
			};

			const res = await fetch('/secretary', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(payload)
			});

			const data = await res.json().catch(() => ({}));

			if (!res.ok) {
				errorMsg = data?.error ? String(data.error) : `Erreur serveur (${res.status})`;
				return;
			}

			seances = (data.seances ?? []) as SeanceOption[];
			if (seances.length === 1) seanceId = seances[0].idSeance;
		} catch (e: any) {
			errorMsg = String(e);
		} finally {
			loadingSeances = false;
		}
	}

	function onChangeType(v: 'absence' | 'retard') {
		selectedType = v;
		successMsg = '';
		errorMsg = '';

		if (selectedType === 'retard') {
			heureDebut = '';
			heureFin = '';
			if (selectedStudent && date) loadSeances();
		} else {
			seances = [];
			seanceId = '';
		}
	}

	function buildTimestamp(dateStr: string, timeStr: string) {
		const d = dateStr?.trim();
		const t = timeStr?.trim();
		if (!d) return null;
		if (!t) return null;
		return `${d} ${t}:00`;
	}

	async function submit() {
		successMsg = '';
		errorMsg = '';

		if (!selectedStudent) {
			errorMsg = 'Selectionne un etudiant.';
			return;
		}

		if (!date) {
			errorMsg = 'Selectionne une date.';
			return;
		}

		loadingSubmit = true;

		try {
			if (selectedType === 'absence') {
				const debutAbsence = buildTimestamp(date, heureDebut);
				const finAbsence = buildTimestamp(date, heureFin);

				const payload = {
					action: 'createAbsence',
					studentId: selectedStudent.idEtudiant,
					date,
					debutAbsence,
					finAbsence,
					motif: commentaire
				};

				console.log('SUBMIT absence payload', payload);

				const res = await fetch('/secretary', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(payload)
				});

				console.log('SUBMIT absence status', res.status);

				const data = await res.json().catch(() => ({}));
				console.log('SUBMIT absence response', data);

				if (!res.ok) {
					errorMsg = data?.error ? String(data.error) : `Erreur serveur (${res.status})`;
					return;
				}

				successMsg = `Absence creee (id=${data?.insertId ?? '?'}, affected=${data?.affectedRows ?? '?'})`;
				commentaire = '';
				heureDebut = '';
				heureFin = '';
			} else {
				if (!seanceId) {
					errorMsg = 'Selectionne une seance pour le retard.';
					return;
				}

				const payload = {
					action: 'createRetard',
					studentId: selectedStudent.idEtudiant,
					seanceId,
					motif: commentaire
				};

				console.log('SUBMIT retard payload', payload);

				const res = await fetch('/secretary', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(payload)
				});

				console.log('SUBMIT retard status', res.status);

				const data = await res.json().catch(() => ({}));
				console.log('SUBMIT retard response', data);

				if (!res.ok) {
					errorMsg = data?.error ? String(data.error) : `Erreur serveur (${res.status})`;
					return;
				}

				successMsg = `Retard cree (id=${data?.insertId ?? '?'}, affected=${data?.affectedRows ?? '?'})`;
				commentaire = '';
			}
		} catch (e: any) {
			errorMsg = String(e);
		} finally {
			loadingSubmit = false;
		}
	}
</script>

<section class="rounded-2xl border border-slate-200 bg-white shadow-sm">
	<div class="flex items-center justify-between border-b border-slate-200 p-6">
		<h3 class="text-lg font-semibold text-slate-900">Ajouter une absence / un retard</h3>

		<button
			type="button"
			class="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
			on:click={submit}
			disabled={loadingSubmit}
		>
			{#if loadingSubmit}Envoi...{:else}Enregistrer{/if}
		</button>
	</div>

	<div class="p-6 space-y-5">
		{#if errorMsg}
			<div class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorMsg}</div>
		{/if}

		{#if successMsg}
			<div class="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">{successMsg}</div>
		{/if}

		<div class="grid gap-4 lg:grid-cols-2">
			<div>
				<StudentSearchBar on:selectStudent={onSelectStudent} />

				{#if selectedStudent}
					<div class="mt-2 text-sm text-slate-700">
						<span class="font-medium">Étudiant sélectionné :</span>
						{selectedStudent.name}
						{#if selectedStudent.classe}
							<span class="text-slate-500"> — {selectedStudent.classe}</span>
						{/if}
					</div>
				{/if}

			</div>

			<div class="space-y-3">
				<div class="text-xs font-medium text-slate-600">Type</div>
				<div class="flex items-center gap-3">
					<label class="inline-flex items-center gap-2 text-sm">
						<input
							type="radio"
							name="type"
							value="absence"
							checked={selectedType === 'absence'}
							on:change={() => onChangeType('absence')}
						/>
						Absence
					</label>

					<label class="inline-flex items-center gap-2 text-sm">
						<input
							type="radio"
							name="type"
							value="retard"
							checked={selectedType === 'retard'}
							on:change={() => onChangeType('retard')}
						/>
						Retard
					</label>
				</div>
			</div>
		</div>

		<div class="grid gap-4 lg:grid-cols-2">
			<div>
				<label class="mb-1 block text-xs font-medium text-slate-600">Date</label>
				<input
					type="date"
					class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
					bind:value={date}
					on:change={() => {
						successMsg = '';
						errorMsg = '';
						if (selectedType === 'retard') loadSeances();
					}}
				/>
			</div>

			{#if selectedType === 'absence'}
				<div class="grid grid-cols-2 gap-3">
					<div>
						<label class="mb-1 block text-xs font-medium text-slate-600">Heure debut</label>
						<input
							type="time"
							class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
							bind:value={heureDebut}
						/>
					</div>
					<div>
						<label class="mb-1 block text-xs font-medium text-slate-600">Heure fin</label>
						<input
							type="time"
							class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
							bind:value={heureFin}
						/>
					</div>
				</div>
			{:else}
				<div>
					<label class="mb-1 block text-xs font-medium text-slate-600">Seance</label>

					{#if !selectedStudent || !date}
						<div class="text-sm text-slate-500">Selectionne un etudiant et une date.</div>
					{:else if loadingSeances}
						<div class="text-sm text-slate-500">Chargement des seances...</div>
					{:else if seances.length === 0}
						<div class="text-sm text-slate-500">Aucune seance trouvee pour cette date.</div>
					{:else}
						<select
							class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
							bind:value={seanceId}
						>
							<option value="" disabled>Selectionner une seance</option>
							{#each seances as s (s.idSeance)}
								<option value={s.idSeance}>
									{s.cours} — {s.heureDebut}-{s.heureFin}
								</option>
							{/each}
						</select>
					{/if}
				</div>
			{/if}
		</div>

		<div>
			<label class="mb-1 block text-xs font-medium text-slate-600">Commentaire</label>
			<textarea
				class="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
				rows="3"
				placeholder="Motif / commentaire..."
				bind:value={commentaire}
			/>
		</div>
	</div>
</section>
