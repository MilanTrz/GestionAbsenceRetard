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

	const CRENEAUX = [
		{ label: '08:00 – 09:50', debut: '08:00', fin: '09:50' },
		{ label: '10:10 – 12:00', debut: '10:10', fin: '12:00' },
		{ label: '14:00 – 15:50', debut: '14:00', fin: '15:50' },
		{ label: '16:10 – 18:00', debut: '16:10', fin: '18:00' },
		{ label: '13:30 – 15:50', debut: '13:30', fin: '15:50' },
		{ label: '16:10 – 17:30', debut: '16:10', fin: '17:30' },
	];

	let selectedStudent: SelectedStudent | null = null;
	let selectedType: 'absence' | 'retard' = 'absence';
	let absenceMode: 'creneau' | 'periode' = 'creneau';

	let date = '';
	let dateFin = '';
	let selectedCreneau = '';
	let seanceId = '';
	let seances: SeanceOption[] = [];
	let commentaire = '';

	let loadingSeances = false;
	let loadingSubmit = false;
	let errorMsg = '';
	let successMsg = '';

	$: creneauObj = CRENEAUX.find((c) => c.label === selectedCreneau) ?? null;

	function onSelectStudent(e: CustomEvent<{ idEtudiant: string; name: string; classe?: string }>) {
		selectedStudent = { idEtudiant: e.detail.idEtudiant, name: e.detail.name, classe: e.detail.classe };
		successMsg = '';
		errorMsg = '';
		seanceId = '';
		seances = [];
		if (selectedType === 'retard' && date) loadSeances();
	}

	async function loadSeances() {
		if (!selectedStudent || !date) { seances = []; seanceId = ''; return; }

		loadingSeances = true;
		errorMsg = '';
		seances = [];
		seanceId = '';

		try {
			const res = await fetch('/secretary', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ action: 'seancesForStudentDate', studentId: selectedStudent.idEtudiant, date })
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) { errorMsg = data?.error ?? `Erreur serveur (${res.status})`; return; }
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
		selectedCreneau = '';
		dateFin = '';
		if (selectedType === 'retard') {
			absenceMode = 'creneau';
			if (selectedStudent && date) loadSeances();
		} else {
			seances = [];
			seanceId = '';
		}
	}

	function onChangeMode(v: 'creneau' | 'periode') {
		absenceMode = v;
		selectedCreneau = '';
		dateFin = '';
		errorMsg = '';
		successMsg = '';
	}

	function buildTimestamp(dateStr: string, timeStr: string) {
		const d = dateStr?.trim();
		const t = timeStr?.trim();
		if (!d || !t) return null;
		return `${d} ${t}:00`;
	}

	async function submit() {
		successMsg = '';
		errorMsg = '';

		if (!selectedStudent) { errorMsg = 'Selectionne un étudiant.'; return; }
		if (!date) { errorMsg = 'Selectionne une date.'; return; }

		loadingSubmit = true;

		try {
			if (selectedType === 'absence') {
				let debutAbsence: string | null = null;
				let finAbsence: string | null = null;

				if (absenceMode === 'creneau') {
					if (!creneauObj) { errorMsg = 'Selectionne un créneau.'; loadingSubmit = false; return; }
					debutAbsence = buildTimestamp(date, creneauObj.debut);
					finAbsence   = buildTimestamp(date, creneauObj.fin);
				} else {
					// Mode période : début = date 08:00, fin = dateFin 18:00
					if (!dateFin) { errorMsg = 'Selectionne une date de fin.'; loadingSubmit = false; return; }
					if (dateFin < date) { errorMsg = 'La date de fin doit être après la date de début.'; loadingSubmit = false; return; }
					debutAbsence = buildTimestamp(date, '08:00');
					finAbsence   = buildTimestamp(dateFin, '18:00');
				}

				const res = await fetch('/secretary', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						action: 'createAbsence',
						studentId: selectedStudent.idEtudiant,
						debutAbsence,
						finAbsence,
						motif: commentaire
					})
				});

				const data = await res.json().catch(() => ({}));
				if (!res.ok) { errorMsg = data?.error ?? `Erreur serveur (${res.status})`; return; }

				successMsg = absenceMode === 'creneau'
					? `Absence créée (${creneauObj?.label})`
					: `Absence créée du ${date} au ${dateFin}`;

				commentaire = '';
				selectedCreneau = '';
				dateFin = '';

			} else {
				if (!seanceId) { errorMsg = 'Selectionne une séance pour le retard.'; return; }

				const res = await fetch('/secretary', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ action: 'createRetard', studentId: selectedStudent.idEtudiant, seanceId, motif: commentaire })
				});

				const data = await res.json().catch(() => ({}));
				if (!res.ok) { errorMsg = data?.error ?? `Erreur serveur (${res.status})`; return; }

				successMsg = 'Retard créé.';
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

	<div class="space-y-5 p-6">
		{#if errorMsg}
			<div class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{errorMsg}</div>
		{/if}
		{#if successMsg}
			<div class="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">{successMsg}</div>
		{/if}

		<!-- Étudiant + Type -->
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
						<input type="radio" name="type" value="absence" checked={selectedType === 'absence'} on:change={() => onChangeType('absence')} />
						Absence
					</label>
					<label class="inline-flex items-center gap-2 text-sm">
						<input type="radio" name="type" value="retard" checked={selectedType === 'retard'} on:change={() => onChangeType('retard')} />
						Retard
					</label>
				</div>

				<!-- Mode absence -->
				{#if selectedType === 'absence'}
					<div class="flex items-center gap-3">
						<label class="inline-flex items-center gap-2 text-sm">
							<input type="radio" name="absenceMode" value="creneau" checked={absenceMode === 'creneau'} on:change={() => onChangeMode('creneau')} />
							Créneau précis
						</label>
						<label class="inline-flex items-center gap-2 text-sm">
							<input type="radio" name="absenceMode" value="periode" checked={absenceMode === 'periode'} on:change={() => onChangeMode('periode')} />
							Période (plusieurs jours)
						</label>
					</div>
				{/if}
			</div>
		</div>

		<!-- Date(s) + Créneau / Séance -->
		<div class="grid gap-4 lg:grid-cols-2">
			{#if absenceMode === 'periode' && selectedType === 'absence'}
				<!-- Mode période : deux dates -->
				<div class="grid grid-cols-2 gap-3">
					<div>
						<label class="mb-1 block text-xs font-medium text-slate-600">Date de début</label>
						<input
							type="date"
							class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
							bind:value={date}
						/>
					</div>
					<div>
						<label class="mb-1 block text-xs font-medium text-slate-600">Date de fin</label>
						<input
							type="date"
							class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
							bind:value={dateFin}
							min={date}
						/>
					</div>
				</div>
				<div class="rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-500">
					L'absence couvira toute la période du <span class="font-medium text-slate-700">{date || '…'}</span> au <span class="font-medium text-slate-700">{dateFin || '…'}</span> (08:00 → 18:00).
				</div>
			{:else}
				<!-- Mode créneau ou retard : une date -->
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
					<div>
						<label class="mb-1 block text-xs font-medium text-slate-600">Créneau</label>
						<select
							class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
							bind:value={selectedCreneau}
						>
							<option value="" disabled>Sélectionner un créneau</option>
							{#each CRENEAUX as c}
								<option value={c.label}>{c.label}</option>
							{/each}
						</select>
					</div>
				{:else}
					<div>
						<label class="mb-1 block text-xs font-medium text-slate-600">Séance</label>
						{#if !selectedStudent || !date}
							<div class="text-sm text-slate-500">Selectionne un étudiant et une date.</div>
						{:else if loadingSeances}
							<div class="text-sm text-slate-500">Chargement des séances...</div>
						{:else if seances.length === 0}
							<div class="text-sm text-slate-500">Aucune séance trouvée pour cette date.</div>
						{:else}
							<select
								class="block w-full rounded-md border border-slate-300 bg-white px-2 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
								bind:value={seanceId}
							>
								<option value="" disabled>Selectionner une séance</option>
								{#each seances as s (s.idSeance)}
									<option value={s.idSeance}>{s.cours} — {s.heureDebut}-{s.heureFin}</option>
								{/each}
							</select>
						{/if}
					</div>
				{/if}
			{/if}
		</div>

		<!-- Commentaire -->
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