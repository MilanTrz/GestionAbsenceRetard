<script lang="ts">
	export let exams: { id: number; subject: string; date: string }[] = [
		{ id: 1, subject: "Mathématiques", date: "20/12/2025" },
		{ id: 2, subject: "Physique", date: "22/12/2025" }
	];
</script>

<section class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
	<h2 class="text-lg font-semibold text-slate-900">DS à rattraper</h2>
	<ul class="list-disc list-inside text-slate-700">
		{#each exams as exam}
			<li>{exam.subject} – {exam.date}</li>
		{/each}
	</ul>
</section>
