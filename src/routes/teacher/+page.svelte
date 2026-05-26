<script lang="ts">
  import { onMount } from 'svelte';
  import SelectFilters from '$lib/components/teacher/SelectFilters.svelte';
  import AbsentsStudents from '$lib/components/teacher/AbsentsStudents.svelte';
  import IndividualStudent from '$lib/components/teacher/IndividualStudent.svelte';
  import DeclareAbsences from '$lib/components/teacher/DeclareAbsences.svelte';
  import DsRetake from '$lib/components/teacher/RetakeDS.svelte';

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
  let dsAbsentsStudents: any[] = [];
  let dsNextAbsentsStudents: any[] = [];
  let dsGlobalAbsentsStudents: any[] = [];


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
        studentId: opts?.studentId ?? selectedStudentId ?? null,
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

  async function loadIndividualStudent(detail: any) {
  const studentId = detail?.idEtudiant;

  if (!studentId) {
    console.warn('No studentId received:', detail);
    return;
  }

  selectedStudentId = String(studentId);

  await loadTeacher({
    classId: selectedClass,
    courseId: selectedCourse,
    seanceId: selectedSeance,
    studentId: selectedStudentId
  });
}

  function onSelectStudent(event: CustomEvent<{ idEtudiant: string }>) {
    void loadIndividualStudent(event.detail);
  }

  onMount(() => loadTeacher());
</script>

<div class="min-h-screen bg-gray-50">
  <header class="border-b bg-white shadow-sm">
    <div class="px-6 py-4 lg:px-8">
      <div class="flex items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-semibold text-gray-900">Tableau de bord</h1>
          <p class="mt-1 text-sm text-gray-500">Suivi des absences, séances et DS à rattraper.</p>
        </div>
      </div>
    </div>
  </header>

  <main class="space-y-8 p-6 lg:p-8">

    <!-- Filtres -->
    <section class="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div class="border-b border-slate-100 px-6 py-4">
        <h2 class="text-lg font-semibold text-slate-900">Filtres</h2>
        <p class="text-sm text-slate-500">Sélectionne une classe, un module et une séance</p>
      </div>
      <div class="px-6 py-4">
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
          on:selectStudent={onSelectStudent}
        />
      </div>
    </section>

    <!-- Déclarer des absences -->
    <section class="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div class="border-b border-slate-100 px-6 py-4">
        <h2 class="text-lg font-semibold text-slate-900">Déclarer des absences</h2>
        <p class="text-sm text-slate-500">
          {#if selectedSeance}
            Coche les étudiants absents puis enregistre
          {:else}
            Sélectionne une séance dans les filtres
          {/if}
        </p>
      </div>
      <div class="px-6 py-4">
        <DeclareAbsences
          {selectedSeance}
          on:saved={() => loadTeacher({ seanceId: selectedSeance })}
        />
      </div>
    </section>

    <!-- Absents séance courante + prochaine séance -->
    <section class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div class="border-b border-slate-100 px-6 py-4">
          <h2 class="text-lg font-semibold text-slate-900">Absents sur la séance</h2>
          <p class="text-sm text-slate-500">Liste des étudiants absents sur la séance sélectionnée</p>
        </div>
        <div class="px-6 py-4">
          <AbsentsStudents
            absentsStudent={absentsStudents}
            {selectedStudentId}
            on:selectStudent={onSelectStudent}
          />
        </div>
      </div>

      <div class="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div class="border-b border-slate-100 px-6 py-4">
          <h2 class="text-lg font-semibold text-slate-900">Prochaine séance</h2>
          <p class="text-sm text-slate-500">
            {#if nextSeance}
              {nextSeance.label}
            {:else}
              Aucune prochaine séance
            {/if}
          </p>
        </div>
        <div class="px-6 py-4">
          {#if nextSeance}
            <AbsentsStudents
              absentsStudent={nextAbsentsStudents}
              {selectedStudentId}
              on:selectStudent={onSelectStudent}
            />
          {:else}
            <div class="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
              Aucune prochaine séance.
            </div>
          {/if}
        </div>
      </div>
    </section>

    <!-- DS à rattraper tous groupes -->
    <section class="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div class="border-b border-slate-100 px-6 py-4">
        <h2 class="text-lg font-semibold text-slate-900">DS à rattraper — tous groupes</h2>
        <p class="text-sm text-slate-500">Étudiants à reprogrammer, indépendamment du groupe</p>
      </div>
      <div class="px-6 py-4">
        <DsRetake
          dsList={dsGlobalAbsentsStudents}
          {selectedStudentId}
          on:selectStudent={onSelectStudent}
        />
      </div>
    </section>

    <!-- Détails étudiant -->
    <section class="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div class="border-b border-slate-100 px-6 py-4">
        <h2 class="text-lg font-semibold text-slate-900">Détails étudiant</h2>
        <p class="text-sm text-slate-500">Historique et statistiques</p>
      </div>
      <div class="px-6 py-4">
        <IndividualStudent
          student={individualStudent}
          {selectedClass}
          {selectedCourse}
          {selectedSeance}
          on:selectStudent={onSelectStudent}
        />
      </div>
    </section>

  </main>
</div>