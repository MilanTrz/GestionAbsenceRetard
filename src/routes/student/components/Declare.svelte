<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { sessionStore } from '$lib/store/sessionStore';
	import { statusPills, typePills, formatDateTime } from '$lib/utils/ui-constants';
	import FileUpload from '$lib/components/FileUpload.svelte';
	import OptionalLabel from '$lib/components/OptionalLabel.svelte';

	const session = sessionStore.get();
	const studentId = session?.userId || 1;

	// Form state
	let startDate = '';
	let startTime = '';
	let endDate = '';
	let endTime = '';
	let motif: string = '';
	let file: File | null = null;
	let isSubmitting = false;
	let submitError: string | null = null;
	let submitSuccess = false;

	// Recent declarations (mock until API is wired)
	type RecentDecl = {
		id: string;
		type: 'Absence';
		course?: string;
		start: string;
		end?: string;
		motif: string;
		status: 'En attente' | 'Approuvée' | 'Rejetée';
	};

	let recent: RecentDecl[] = [];

	const fetchRecentDeclarations = async () => {
		try {
			const response = await fetch(`/api/students/recent-declarations?studentId=${studentId}`);
			if (!response.ok) throw new Error('Failed to fetch recent declarations');
			const data = await response.json();
			recent = (data.data || []).map((d: any) => ({
				id: String(d.id),
				type: 'Absence' as const,
				start: d.startDate,
				end: d.endDate,
				motif: d.motif,
				status: d.status
			}));
		} catch (err) {
			console.error('Error fetching recent declarations:', err);
		}
	};

	onMount(() => {
		// Read URL parameters for préremplissage
		const params = $page.url.searchParams;
		const urlStartDate = params.get('startDate');
		const urlStartTime = params.get('startTime');

		if (urlStartDate) {
			startDate = urlStartDate;
		}
		if (urlStartTime) {
			startTime = urlStartTime;
		}

		fetchRecentDeclarations();
	});

	// Validation
	const isValid = () => {
		if (!startDate || !startTime) return false;
		if (!motif.trim()) return false;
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
			// Handle defaults: no endTime = 18:00, no endDate = same day
			const finalEndDate = endDate || startDate;
			const finalEndTime = endTime || '18:00';

			// Upload file first if provided
			let uploadedFileUrl: string | null = null;
			if (file) {
				const uploadFormData = new FormData();
				uploadFormData.append('file', file);
				uploadFormData.append('prefix', 'declaration');
				const uploadRes = await fetch('/api/students/upload', {
					method: 'POST',
					body: uploadFormData
				});
				if (!uploadRes.ok) {
					const uploadData = await uploadRes.json().catch(() => ({}));
					throw new Error(uploadData.error || 'Failed to upload declaration attachment');
				}
				const uploadData = await uploadRes.json();
				uploadedFileUrl = uploadData.fileUrl;
			}

			const payload: Record<string, unknown> = {
				studentId,
				startAt: composeISO(startDate, startTime),
				endAt: composeISO(finalEndDate, finalEndTime),
				motif,
				fileUrl: uploadedFileUrl
			};

			const formData = new FormData();
			Object.entries(payload).forEach(([k, v]) => {
				if (v !== null && v !== undefined) {
					formData.append(k, String(v));
				}
			});

			const res = await fetch('/api/students/declare', {
				method: 'POST',
				body: formData
			});

			if (!res.ok) {
				const errorData = await res.json();
				throw new Error(errorData.error || 'Failed to submit declaration');
			}

			// Refresh recent list
			await fetchRecentDeclarations();

			// Reset form
			file = null;
			endDate = '';
			endTime = '';
			motif = '';
			startDate = '';
			startTime = '';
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
			<h1 class="text-3xl font-semibold text-slate-900">Déclarer une absence</h1>
			<p class="text-base text-slate-500">
				Remplissez le formulaire ci-dessous pour déclarer votre absence.
			</p>
		</div>
	</header>

	<div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
		<div class="border-b border-slate-100 px-6 py-5">
			<div class="grid gap-6">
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
						<OptionalLabel
							label="Date de fin"
							tooltip="Si non renseignée, l'absence sera considérée sur la journée du début uniquement."
							htmlFor="end-date"
						/>
						<input
							id="end-date"
							type="date"
							bind:value={endDate}
							class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-300 focus:ring-2 focus:ring-slate-100"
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
						<OptionalLabel
							label="Horaire de fin"
							tooltip="Si non renseignée, l'heure de fin sera fixée à 18:00 par défaut."
							htmlFor="end-time"
						/>
						<input
							id="end-time"
							type="time"
							bind:value={endTime}
							class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-300 focus:ring-2 focus:ring-slate-100"
						/>
					</div>
				</div>

				<!-- Motif -->
				<div class="space-y-2">
					<label for="motif" class="text-sm font-semibold text-slate-700">Motif</label>
					<input
						id="motif"
						type="text"
						bind:value={motif}
						placeholder="Ex: Maladie, rendez-vous médical, problème de transport..."
						class="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-300 focus:ring-2 focus:ring-slate-100"
					/>
				</div>

				<!-- Fichier justificatif -->
				<FileUpload
					bind:file
					label="Fichier justificatif"
					optional={true}
					tooltip="Vous pouvez joindre un justificatif maintenant ou l'ajouter plus tard depuis la page Justificatifs."
					accept=".pdf"
				/>

				<!-- Actions -->
				<div class="flex items-center justify-end gap-3">
					<button
						type="button"
						class="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
						on:click={() => {
							// reset minimal fields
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
											{d.course ? `${d.course}, ` : ''}
											{formatDateTime(d.start)}{d.end ? ` - ${formatDateTime(d.end)}` : ''} , {d.motif}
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
