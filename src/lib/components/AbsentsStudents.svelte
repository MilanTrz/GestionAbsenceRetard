<script lang="ts">
	import Table from "./Table.svelte";

	type Student = {
		id: number;
		name: string;
		presentCurrent: boolean;
		presentNext: boolean;
	};

	// Mock de donnees
	const students: Student[] = [
		{ id: 1, name: "Alice", presentCurrent: true, presentNext: false },
		{ id: 2, name: "Bob", presentCurrent: false, presentNext: false },
		{ id: 3, name: "Charlie", presentCurrent: false, presentNext: true }
	];

	// Colonnes du tableau
	const columns = [
		{ key: "name", label: "Nom" },
		{
			label: "Statut",
			accessor: () => "Absent"
		}
	];

	// Etudiants absents categorie 1: seance actuelle
	const absentCurrent = students.filter(s => !s.presentCurrent);

	// Etudiants absents categorie 2: prochaine seance
	const absentNext = students.filter(s => !s.presentNext);
</script>

<div class="w-full flex flex-col gap-10">
	<section>
		<h2 class="text-xl font-bold mb-4">Etudiants absents - seance actuelle</h2>
		<Table {columns} rows={absentCurrent} striped />
	</section>

	<section>
		<h2 class="text-xl font-bold mb-4">Etudiants absents - prochaine seance</h2>
		<Table {columns} rows={absentNext} striped />
	</section>
</div>
