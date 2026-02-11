<script lang="ts">
  import { onMount } from 'svelte';
  import SelectFilters from '$lib/components/teacher/SelectFilters.svelte';
  import AbsentsStudents from '$lib/components/teacher/AbsentsStudents.svelte';
  import IndividualStudent from '$lib/components/teacher/IndividualStudent.svelte';

  let classes: { id: string; label: string }[] = [];
  let selectedClass = '';

  let courses: { id: string; label: string }[] = [];
  let selectedCourse = '';

  let seances: { id: string; label: string }[] = [];
  let selectedSeance = '';

  let absentsStudents: any[] = [];
  let selectedStudentId = '';

  let nextSeance: { id: string; label: string } | null = null;
  let nextAbsentsStudents: any[] = [];

  // DS
  let dsAbsentsStudents: any[] = [];
  let dsNextAbsentsStudents: any[] = [];
  let dsGlobalAbsentsStudents: any[] = [];

  // 🔹 FUSION DES DS
  $: dsToCatchUpStudents = Array.from(
    new Map(
      [...(dsAbsentsStudents ?? []), ...(dsNextAbsentsStudents ?? [])].map((s) => [s.idEtudiant, s])
    ).values()
  );

  let individualStudent: any = {
    id: '',
    userId: '',
    name: 'Aucun étudiant sélectionné',
    classe: '',
    email: '',
    stats: { totalAbsences: 0, unjustifiedAbsences: 0, dsToCatchUp: 0 },
    absences: []
  };

  async function loadTeacher(opts?: {
    classId?: string | null;
    courseId?: string | null;
    seanceId?: string | null;
    studentId?: string | null;
  }) {
    const res = await fetch('/teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        classId: opts?.classId ?? selectedClass ?? null,
        courseId: opts?.courseId ?? selectedCourse ?? null,
        seanceId: opts?.seanceId ?? selectedSeance ?? null,
        studentId: opts?.studentId ?? selectedStudentId ?? null
      })
    });

    if (!res.ok) return;

    const data = await res.json();

    classes = data.classes ?? [];
    selectedClass = String(data.selectedClassId ?? selectedClass);

    courses = data.courses ?? [];
    selectedCourse = String(data.selectedCourseId ?? selectedCourse);

    seances = data.seances ?? [];
    selectedSeance = String(data.selectedSeanceId ?? selectedSeance);

    absentsStudents = data.absentsStudents ?? [];

    nextSeance = data.nextSeance ? { id: String(data.nextSeance.id), label: data.nextSeance.label } : null;

    nextAbsentsStudents = data.nextAbsentsStudents ?? [];

    dsAbsentsStudents = data.dsAbsentsStudents ?? [];
    dsNextAbsentsStudents = data.dsNextAbsentsStudents ?? [];
    dsGlobalAbsentsStudents = data.dsGlobalAbsentsStudents ?? [];

    individualStudent = data.individualStudent ?? individualStudent;
  }

  async function loadIndividualStudent(studentRow: any) {
    const studentId = studentRow?.idEtudiant ?? studentRow?.id ?? null;
    if (!studentId) return;

    selectedStudentId = String(studentId);
    await loadTeacher({ studentId: selectedStudentId });
  }

  onMount(() => loadTeacher());
</script>

<!-- LAYOUT "dashboard" (visuel seulement) -->
<div class="min-h-screen bg-gray-50">
  <!-- Header -->
  <header class="border-b bg-white shadow-sm">
    <div class="px-6 py-4 lg:px-8">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h2 class="text-2xl font-semibold text-gray-900">Tableau de bord — Enseignant</h2>
          <p class="mt-1 text-sm text-gray-500">Absences, séances et DS à rattraper</p>
        </div>

        <div class="flex items-center gap-3">
          <div class="hidden text-right sm:block">
            <p class="text-sm font-medium text-gray-900">Enseignant</p>
            <p class="text-xs text-gray-500">Espace gestion</p>
          </div>
          <div class="h-10 w-10 rounded-full bg-gray-200"></div>
        </div>
      </div>
    </div>
  </header>

  <main class="space-y-8 p-6 lg:p-8">
    <!-- Filtres (dans une carte comme sur le design exemple) -->
    <section class="rounded-lg border bg-white shadow-sm">
      <div class="border-b p-6">
        <h3 class="text-lg font-semibold text-gray-900">Filtres</h3>
        <p class="mt-1 text-sm text-gray-500">Sélectionne une classe, un module et une séance</p>
      </div>
      <div class="p-6">
        <SelectFilters
          {classes}
          {courses}
          {seances}
          bind:selectedClass
          bind:selectedCourse
          bind:selectedSeance
          on:groupChange={() => loadTeacher({ classId: selectedClass })}
          on:courseChange={() => loadTeacher({ courseId: selectedCourse })}
          on:seanceChange={() => loadTeacher({ seanceId: selectedSeance })}
        />
      </div>
    </section>

    <!-- 2 colonnes : absents séance + prochaine séance -->
    <section class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div class="rounded-lg border bg-white shadow-sm">
        <div class="border-b p-6">
          <h3 class="text-lg font-semibold text-gray-900">Absents sur la séance</h3>
          <p class="mt-1 text-sm text-gray-500">Liste des étudiants absents sur la séance sélectionnée</p>
        </div>
        <div class="p-6">
          <AbsentsStudents
            absentsStudent={absentsStudents}
            {selectedStudentId}
            on:selectStudent={(e) => loadIndividualStudent(e.detail)}
          />
        </div>
      </div>

      <div class="rounded-lg border bg-white shadow-sm">
        <div class="border-b p-6">
          <h3 class="text-lg font-semibold text-gray-900">Prochaine séance</h3>
          <p class="mt-1 text-sm text-gray-500">
            {#if nextSeance}
              {nextSeance.label}
            {:else}
              Aucune prochaine séance
            {/if}
          </p>
        </div>

        <div class="p-6">
          {#if nextSeance}
            <AbsentsStudents
              absentsStudent={nextAbsentsStudents}
              {selectedStudentId}
              on:selectStudent={(e) => loadIndividualStudent(e.detail)}
            />
          {:else}
            <div class="rounded-md border border-dashed bg-gray-50 p-4 text-sm text-gray-500">
              Aucune prochaine séance.
            </div>
          {/if}
        </div>
      </div>
    </section>

    <!-- DS à rattraper (plein largeur) -->
    <section class="rounded-lg border bg-white shadow-sm">
      <div class="border-b p-6">
        <h3 class="text-lg font-semibold text-gray-900">DS à rattraper — tous groupes</h3>
        <p class="mt-1 text-sm text-gray-500">Étudiants à reprogrammer, indépendamment du groupe</p>
      </div>

      <div class="p-6">
        {#if dsGlobalAbsentsStudents.length === 0}
          <div class="rounded-md border border-dashed bg-gray-50 p-4 text-sm text-gray-500">
            Aucun DS à rattraper.
          </div>
        {:else}
          <AbsentsStudents
            absentsStudent={dsGlobalAbsentsStudents}
            selectedStudentId={selectedStudentId}
            on:selectStudent={(e) => loadIndividualStudent(e.detail)}
          />
        {/if}
      </div>
    </section>

    <!-- Détails étudiant (plein largeur) -->
    <section class="rounded-lg border bg-white shadow-sm">
      <div class="border-b p-6">
        <h3 class="text-lg font-semibold text-gray-900">Détails étudiant</h3>
        <p class="mt-1 text-sm text-gray-500">Historique et statistiques</p>
      </div>
      <div class="p-6">
        <IndividualStudent
          student={individualStudent}
          {selectedClass}
          {selectedCourse}
          {selectedSeance}
          on:selectStudent={(e) => loadIndividualStudent(e.detail)}
        />
      </div>
    </section>
  </main>
</div>