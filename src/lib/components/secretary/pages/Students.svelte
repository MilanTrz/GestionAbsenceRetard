<script lang="ts">
	import StudentSearchBar from '$lib/components/secretary/pagesComponent/StudentSearchBar.svelte';

	let selectedStudentId = '';
	let loading = false;
	let error = '';

	let student: any = null;

	async function loadStudent(studentId: string) {
		loading = true;
		error = '';
		student = null;

		try {
			const res = await fetch('/secretary', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ studentId })
			});

			if (!res.ok) {
				error = `Erreur serveur (${res.status})`;
				return;
			}

			const data = await res.json();
			student = data.individualStudent ?? null;

			if (!student) {
				error = "Etudiant introuvable.";
			}
		} catch (e: any) {
			error = String(e);
		} finally {
			loading = false;
		}
	}

	function onSelectStudent(e: CustomEvent<{ idEtudiant: string }>) {
		selectedStudentId = e.detail.idEtudiant;
		loadStudent(selectedStudentId);
	}
</script>

<section class="space-y-4">
	<h1 class="text-xl font-semibold text-slate-900">Etudiants</h1>

	<StudentSearchBar on:selectStudent={onSelectStudent} />

	{#if loading}
		<div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
			<div class="text-sm text-slate-500">Chargement...</div>
		</div>
	{:else if error}
		<div class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
			{error}
		</div>
	{:else if student}
		<div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
			<div class="flex items-start justify-between gap-4">
				<div>
					<div class="text-sm text-slate-500">Etudiant</div>
					<div class="mt-1 text-lg font-semibold text-slate-900">{student.name}</div>
					<div class="mt-1 text-sm text-slate-600">
						ID utilisateur: {student.userId} — Classe: {student.classe || '-'}
					</div>
					<div class="mt-1 text-sm text-slate-600">Email: {student.email || '-'}</div>
				</div>
			</div>

			<div class="grid gap-3 sm:grid-cols-3">
				<div class="rounded-xl border border-slate-200 bg-slate-50 p-3">
					<div class="text-xs text-slate-500">Absences totales</div>
					<div class="mt-1 text-lg font-semibold text-slate-900">{student.stats?.totalAbsences ?? 0}</div>
				</div>

				<div class="rounded-xl border border-slate-200 bg-slate-50 p-3">
					<div class="text-xs text-slate-500">Non justifiees</div>
					<div class="mt-1 text-lg font-semibold text-slate-900">{student.stats?.unjustifiedAbsences ?? 0}</div>
				</div>

				<div class="rounded-xl border border-slate-200 bg-slate-50 p-3">
					<div class="text-xs text-slate-500">DS a rattraper</div>
					<div class="mt-1 text-lg font-semibold text-slate-900">{student.stats?.dsToCatchUp ?? 0}</div>
				</div>
			</div>

			<div class="pt-2">
				<div class="text-sm font-semibold text-slate-900">Historique des absences</div>

				{#if student.absences?.length > 0}
					<div class="mt-2 overflow-auto rounded-xl border border-slate-200">
						<table class="min-w-full divide-y divide-slate-200 bg-white">
							<thead class="bg-slate-50">
								<tr>
									<th class="px-4 py-2 text-left text-xs font-semibold text-slate-600">Date</th>
									<th class="px-4 py-2 text-left text-xs font-semibold text-slate-600">Cours</th>
									<th class="px-4 py-2 text-left text-xs font-semibold text-slate-600">Statut</th>
									<th class="px-4 py-2 text-left text-xs font-semibold text-slate-600">Justification</th>
									<th class="px-4 py-2 text-left text-xs font-semibold text-slate-600">DS</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-slate-200">
								{#each student.absences as a}
									<tr>
										<td class="px-4 py-2 text-sm text-slate-900">{a.date}</td>
										<td class="px-4 py-2 text-sm text-slate-900">{a.cours}</td>
										<td class="px-4 py-2 text-sm text-slate-900">{a.statut}</td>
										<td class="px-4 py-2 text-sm text-slate-900">{a.justification}</td>
										<td class="px-4 py-2 text-sm text-slate-900">
											<input type="checkbox" checked={Number(a.ds) === 1} disabled />
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{:else}
					<div class="mt-2 text-sm text-slate-500">Aucune absence.</div>
				{/if}
			</div>
		</div>
	{:else}
		<div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
			<div class="text-sm text-slate-500">Selectionne un etudiant via la recherche.</div>
		</div>
	{/if}
</section>
