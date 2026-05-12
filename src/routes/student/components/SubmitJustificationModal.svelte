<script lang="ts">
	import type { LackRecord } from '$lib/types/absences';
	import { sessionStore } from '$lib/store/sessionStore';
	import FileUpload from '$lib/components/FileUpload.svelte';

	export let isOpen = false;
	export let absenceOptions: LackRecord[] = [];
	export let preselectedAbsenceId: string | null = null;
	export let onClose: () => void;
	export let onSuccess: () => void;

	const session = sessionStore.get();
	const studentId = session?.userId || 1;

	let selectedAbsenceId = '';
	let file: File | null = null;
	let isSubmitting = false;
	let submitError: string | null = null;

	$: if (preselectedAbsenceId && preselectedAbsenceId !== selectedAbsenceId) {
		selectedAbsenceId = preselectedAbsenceId;
	}

	$: if (isOpen && !selectedAbsenceId && preselectedAbsenceId) {
		selectedAbsenceId = preselectedAbsenceId;
	}

	$: isValidSubmission = Boolean(selectedAbsenceId && file);

	const handleSubmit = async () => {
		submitError = null;
		if (!isValidSubmission) {
			submitError = 'Veuillez sélectionner une absence et joindre un fichier.';
			return;
		}
		isSubmitting = true;
		try {
			// Upload file first
			if (!file) {
				throw new Error('Aucun fichier sélectionné');
			}

			const uploadFormData = new FormData();
			uploadFormData.append('file', file);
			uploadFormData.append('prefix', `justification-${selectedAbsenceId}`);

			const uploadRes = await fetch('/api/students/upload', {
				method: 'POST',
				body: uploadFormData
			});

			if (!uploadRes.ok) {
				const data = await uploadRes.json().catch(() => ({}));
				throw new Error(data.error || 'Échec du téléchargement du fichier');
			}

			const uploadData = await uploadRes.json();

			// Create justification with uploaded file URL
			const formData = new FormData();
			formData.append('studentId', String(studentId));
			formData.append('absenceId', selectedAbsenceId);
			formData.append('fileUrl', uploadData.fileUrl);

			const res = await fetch('/api/students/justifications', {
				method: 'POST',
				body: formData
			});

			if (!res.ok) {
				const data = await res.json().catch(() => ({}));
				throw new Error(data.error || 'Impossible de soumettre le justificatif');
			}

			// Reset form
			file = null;
			selectedAbsenceId = '';

			onSuccess();
			onClose();
		} catch (err) {
			submitError = err instanceof Error ? err.message : 'Erreur inconnue';
		} finally {
			isSubmitting = false;
		}
	};

	const formatDateTime = (dateStr: string) => {
		const date = new Date(dateStr);
		return new Intl.DateTimeFormat('fr-FR', {
			day: 'numeric',
			month: 'long',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		}).format(date);
	};

	const formatAbsenceLabel = (absence: LackRecord) => {
		const startDate = new Date(absence.lackDate);
		const endDate = absence.lackEndDate ? new Date(absence.lackEndDate) : startDate;

		const isSameDay =
			startDate.getFullYear() === endDate.getFullYear() &&
			startDate.getMonth() === endDate.getMonth() &&
			startDate.getDate() === endDate.getDate();

		const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
			day: 'numeric',
			month: 'long',
			year: 'numeric'
		});

		const timeFormatter = new Intl.DateTimeFormat('fr-FR', {
			hour: '2-digit',
			minute: '2-digit'
		});

		if (isSameDay) {
			return `le ${dateFormatter.format(startDate)} de ${timeFormatter.format(startDate)} à ${timeFormatter.format(endDate)}`;
		} else {
			return `du ${dateFormatter.format(startDate)} à ${timeFormatter.format(startDate)} au ${dateFormatter.format(endDate)} à ${timeFormatter.format(endDate)}`;
		}
	};
</script>

{#if isOpen}
	<!-- svelte-ignore a11y-click-events-have-key-events -->
	<!-- svelte-ignore a11y-no-static-element-interactions -->
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
		on:click={onClose}
	>
		<!-- svelte-ignore a11y-click-events-have-key-events -->
		<!-- svelte-ignore a11y-no-static-element-interactions -->
		<div
			class="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-xl"
			on:click|stopPropagation
		>
			<div class="border-b border-slate-100 px-6 py-5">
				<div class="flex items-center justify-between">
					<h2 class="text-xl font-semibold text-slate-900">Soumettre un justificatif</h2>
					<button
						type="button"
						class="rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
						aria-label="Fermer"
						on:click={onClose}
					>
						<i class="fa-solid fa-xmark"></i>
					</button>
				</div>
			</div>

			<div class="px-6 py-5">
				<div class="space-y-5">
					<!-- Sélection de l'absence -->
					<div class="space-y-2">
						<label for="absence-select" class="text-sm font-semibold text-slate-700"
							>Absence à justifier</label
						>
						<select
							id="absence-select"
							bind:value={selectedAbsenceId}
							class="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-slate-300 focus:ring-2 focus:ring-slate-100"
						>
							<option value="">Sélectionner une absence</option>
							{#each absenceOptions as absence}
								<option value={absence.id}>{formatAbsenceLabel(absence)}</option>
							{/each}
						</select>
					</div>


					<!-- Upload fichier -->
					<FileUpload 
						bind:file
						label="Fichier justificatif"
						accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
					/>

					{#if submitError}
						<div class="rounded-lg border border-rose-200 bg-rose-50 p-3">
							<p class="text-sm text-rose-700">{submitError}</p>
						</div>
					{/if}
				</div>
			</div>

			<div class="border-t border-slate-100 px-6 py-4">
				<div class="flex items-center justify-end gap-3">
					<button
						type="button"
						class="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
						on:click={onClose}
					>
						Annuler
					</button>
					<button
						type="button"
						class="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
						disabled={isSubmitting || !isValidSubmission}
						on:click={handleSubmit}
					>
						{#if isSubmitting}
							<i class="fa-solid fa-spinner fa-spin"></i>
							<span>Envoi...</span>
						{:else}
							<span>Soumettre le justificatif</span>
						{/if}
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}
