<script lang="ts">
	import { onMount } from "svelte";
	import Table from "$lib/components/Table.svelte";

	type Student = {
		id: number;
		name: string;
	};

	let students: Student[] = [];

	const columns = [
		{ key: "name", label: "Nom" }
	];

	onMount(async () => {
		try {
			const res = await fetch("/api/students");
			students = await res.json();
		} catch (err) {
			console.error("Error loading students", err);
		}
	});
</script>

<div class="w-full flex flex-col gap-10">
	<section>
		<h2 class="text-xl font-bold mb-4">Liste des étudiants</h2>
		<Table {columns} rows={students} striped />
	</section>
</div>
