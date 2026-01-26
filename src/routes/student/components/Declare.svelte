<script lang="ts">
	import { onMount } from 'svelte';
	import Card from '$lib/components/Card.svelte';
	import { sessionStore } from '$lib/store/sessionStore';
	import { statusPills, typePills, formatDateTime } from '$lib/utils/ui-constants';

	type DeclarationType = 'Absence' | 'Retard';

	const session = sessionStore.get();
	const studentId = session?.userId || 1;

	// Form state
	let declarationType: DeclarationType = 'Absence';
	let startDate = '';
	let startTime = '';
	let endDate = '';
	let endTime = '';
	let motif: string = '';
	let description = '';
	let file: File | null = null;
	let isSubmitting = false;
	let submitError: string | null = null;
	let submitSuccess = false;

	// Dropdown motif options (example list)
	const motifs = [
		{ value: '', label: 'Sélectionner un motif' },
		{ value: 'Maladie', label: 'Maladie' },
		{ value: 'Transport', label: 'Transport' },
		{ value: 'Administratif', label: 'Administratif' },
		{ value: 'Personnel', label: 'Personnel' }
	];

	// Recent declarations (mock until API is wired)
	type RecentDecl = {
		id: string;
		type: DeclarationType;
		course?: string;
		start: string;
		end?: string;
		motif: string;
		status: 'En attente' | 'Approuvée' | 'Rejetée';
	};

	let recent: RecentDecl[] = [];

	onMount(() => {
		// Mock recent list
		recent = [
			{
				id: 'r1',
				type: 'Absence',
				course: 'Mathématiques',
				start: '2025-01-15T09:00:00Z',
				end: '2025-01-15T12:00:00Z',
				motif: 'Maladie',
				status: 'En attente'
			},
			{
				id: 'r2',
				type: 'Retard',
				course: 'Économie',
				start: '2025-01-12T08:00:00Z',
				motif: 'Transport',
				status: 'Approuvée'
			}
		];
	});

	// File drag & drop handlers
	let isDragActive = false;
	const onDragOver = (e: DragEvent) => {
		e.preventDefault();
		isDragActive = true;
	};
	const onDragLeave = (e: DragEvent) => {
		e.preventDefault();
		isDragActive = false;
	};
	const onDrop = (e: DragEvent) => {
		e.preventDefault();
		isDragActive = false;
		const dt = e.dataTransfer;
		if (dt && dt.files && dt.files[0]) {
			file = dt.files[0];
		}
	};
	const onFileChange = (e: Event) => {
		const input = e.target as HTMLInputElement;
		if (input.files && input.files[0]) {
			file = input.files[0];
		}
	};

	// Validation
	const isValid = () => {
		if (!startDate || !startTime) return false;
		if (declarationType === 'Absence' && (!endDate || !endTime)) return false; // require end for absence periods
		if (!motif) return false;
		return true;
	};

	const composeISO = (d: string, t: string) => {
		// Compose local date+time into ISO for backend; assumes local timezone
		const [year, month, day] = d.split('-').map(Number);
		const [hour, minute] = t.split(':').map(Number);
		const date = new Date(year, month - 1, day, hour, minute, 0);
		return date.toISOString();
	};

	const submitDeclaration = async () => {
		submitError = null;
		submitSuccess = false;
		if (!isValid()) {
			submitError = 'Veuillez remplir les champs requis.';
			return;
		}
		isSubmitting = true;
		try {
			const payload: Record<string, unknown> = {
				studentId,
				type: declarationType,
				startAt: composeISO(startDate, startTime),
				endAt:
					declarationType === 'Absence' && endDate && endTime ? composeISO(endDate, endTime) : null,
				motif,
				description
			};

			const formData = new FormData();
			Object.entries(payload).forEach(([k, v]) => {
				formData.append(k, v === null ? '' : String(v));
			});
			if (file) formData.append('attachment', file);

			const res = await fetch('/api/students/declarations', {
				method: 'POST',
				body: formData
			});

			if (!res.ok) {
				// Fallback to mock success if endpoint not available
				console.warn('POST /api/students/declarations failed, using mock success');
			}

			// Update recent list optimistically
			recent = [
				{
					id: Math.random().toString(36).slice(2),
					type: declarationType,
					course: undefined,
					start: composeISO(startDate, startTime),
					end:
						declarationType === 'Absence' && endDate && endTime
							? composeISO(endDate, endTime)
							: undefined,
					motif,
					status: 'En attente'
				},
				...recent
			];

			// Reset form
			description = '';
			file = null;
			if (declarationType === 'Absence') {
				endDate = '';
				endTime = '';
			}
			submitSuccess = true;
		} catch (err) {
			submitError = err instanceof Error ? err.message : 'Erreur inconnue';
		} finally {
			isSubmitting = false;
		}
	};

	const statusBadge = (s: string) => statusPills[s] || 'bg-slate-50 text-slate-700';
	const typeBadge = (t: string) => typePills[t] || 'bg-slate-50 text-slate-700';
</script>

<section class="space-y-8">
	<header class="space-y-2">
		<div>
			<h1 class="text-3xl font-semibold text-slate-900">Nouvelle déclaration</h1>
			<p class="text-base text-slate-500">
				Remplissez le formulaire ci-dessous pour déclarer votre absence ou retard.
			</p>
		</div>
	</header>

	<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
		<div class="border-b border-slate-100 px-6 py-5">
			<div class="grid gap-6">
				<!-- Type de déclaration -->
				<div class="space-y-2">
					<p class="text-sm font-semibold text-slate-700">Type de déclaration</p>
					<div class="flex gap-6">
						<label class="inline-flex cursor-pointer items-center gap-2">
							<input
								type="radio"
								name="decl-type"
								bind:group={declarationType}
								value="Absence"
								class="h-4 w-4 text-slate-900"
							/>
							<span class="text-sm">Absence</span>
						</label>
						<label class="inline-flex cursor-pointer items-center gap-2">
							<input
								type="radio"
								name="decl-type"
								bind:group={declarationType}
								value="Retard"
								class="h-4 w-4 text-slate-900"
							/>
							<span class="text-sm">Retard</span>
						</label>
					</div>
				</div>

				<!-- Dates / Horaires -->
				<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div class="space-y-2">
						<label for="start-date" class="text-sm font-semibold text-slate-700"
							>Date de début</label
						>
						<input
							id="start-date"
							type="date"
							bind:value={startDate}
							class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-300 focus:ring-2 focus:ring-slate-100"
						/>
					</div>
					<div class="space-y-2">
						<label for="end-date" class="text-sm font-semibold text-slate-700">Date de fin</label>
						<input
							id="end-date"
							type="date"
							bind:value={endDate}
							class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-300 focus:ring-2 focus:ring-slate-100"
							disabled={declarationType === 'Retard'}
						/>
					</div>
					<div class="space-y-2">
						<label for="start-time" class="text-sm font-semibold text-slate-700"
							>Horaire de début</label
						>
						<input
							id="start-time"
							type="time"
							bind:value={startTime}
							class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-300 focus:ring-2 focus:ring-slate-100"
						/>
					</div>
					<div class="space-y-2">
						<label for="end-time" class="text-sm font-semibold text-slate-700">Horaire de fin</label
						>
						<input
							id="end-time"
							type="time"
							bind:value={endTime}
							class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-300 focus:ring-2 focus:ring-slate-100"
							disabled={declarationType === 'Retard'}
						/>
					</div>
				</div>

				<!-- Motif -->
				<div class="space-y-2">
					<label for="motif" class="text-sm font-semibold text-slate-700">Motif</label>
					<select
						id="motif"
						bind:value={motif}
						class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-slate-300 focus:ring-2 focus:ring-slate-100"
					>
						{#each motifs as m}
							<option value={m.value}>{m.label}</option>
						{/each}
					</select>
				</div>

				<!-- Description -->
				<div class="space-y-2">
					<label for="description" class="text-sm font-semibold text-slate-700"
						>Description détaillée</label
					>
					<textarea
						id="description"
						bind:value={description}
						rows={4}
						placeholder="Expliquez en détail les circonstances..."
						class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-300 focus:ring-2 focus:ring-slate-100"
					></textarea>
				</div>

				<!-- Fichier justificatif -->
				<div class="space-y-2">
					<label for="file-input" class="text-sm font-semibold text-slate-700"
						>Justificatif (optionnel)</label
					>
					<div
						role="button"
						tabindex="0"
						class={`rounded-xl border-2 border-dashed ${isDragActive ? 'border-slate-400 bg-slate-50' : 'border-slate-200'} p-6 text-center`}
						on:dragover={onDragOver}
						on:dragleave={onDragLeave}
						on:drop={onDrop}
					>
						<div class="flex flex-col items-center gap-2 text-slate-500">
							<i class="fa-solid fa-cloud-arrow-up text-xl"></i>
							<p class="text-sm">Glissez votre fichier ici ou cliquez pour parcourir</p>
							<label
								class="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
							>
								<input id="file-input" type="file" class="hidden" on:change={onFileChange} />
								Parcourir les fichiers
							</label>
							{#if file}
								<p class="text-xs text-slate-600">Sélectionné: {file.name}</p>
							{/if}
						</div>
					</div>
				</div>

				<!-- Actions -->
				<div class="flex items-center justify-end gap-3">
					<button
						type="button"
						class="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
						on:click={() => {
							// reset minimal fields
							description = '';
							file = null;
						}}>Annuler</button
					>
					<button
						type="button"
						class="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
						disabled={isSubmitting || !isValid()}
						on:click={submitDeclaration}
					>
						{#if isSubmitting}
							<span>Soumission...</span>
						{:else}
							<span>Soumettre la déclaration</span>
						{/if}
					</button>
				</div>

				{#if submitError}
					<p class="text-sm text-rose-600">{submitError}</p>
				{/if}
				{#if submitSuccess}
					<p class="text-sm text-emerald-600">Déclaration soumise avec succès.</p>
				{/if}
			</div>
		</div>

		<!-- Déclarations récentes -->
		<div class="px-6 py-5">
			<h2 class="mb-4 text-lg font-semibold text-slate-900">Déclarations récentes</h2>
			{#if recent.length === 0}
				<p class="text-sm text-slate-500">Aucune déclaration récente.</p>
			{:else}
				<div class="space-y-3">
					{#each recent as d}
						<div
							class="flex items-start gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-slate-300 hover:bg-white"
						>
							<div
								class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600"
							>
								<i class="fa-solid fa-user-clock"></i>
							</div>
							<div class="min-w-0 flex-1">
								<div class="flex items-start justify-between gap-3">
									<div class="min-w-0 flex-1">
										<p class="text-sm text-slate-600">
											<span
												class={`mr-2 rounded-full px-2 py-0.5 text-xs font-semibold ${typeBadge(d.type)}`}
												>{d.type}</span
											>
											{d.course ? `${d.course} • ` : ''}
											{formatDateTime(d.start)}{d.end ? ` → ${formatDateTime(d.end)}` : ''} • {d.motif}
										</p>
									</div>
									<span
										class={`rounded-full px-3 py-1 text-xs font-semibold ${statusBadge(d.status)}`}
										>{d.status}</span
									>
								</div>
							</div>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</section>
