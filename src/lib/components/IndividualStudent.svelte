<script lang="ts">
	export let student: { id: number; name: string; email?: string } = {
		id: 1,
		name: "Alice",
		email: "alice@example.com"
	};
</script>

<section class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
	<h2 class="text-lg font-semibold text-slate-900">{student.name}</h2>
	{#if student.email}
		<p class="text-sm text-slate-600">Email: {student.email}</p>
	{/if}
</section>
