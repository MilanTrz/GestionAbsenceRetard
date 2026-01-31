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
      [...(dsAbsentsStudents ?? []), ...(dsNextAbsentsStudents ?? [])]
        .map(s => [s.idEtudiant, s])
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

    nextSeance = data.nextSeance
      ? { id: String(data.nextSeance.id), label: data.nextSeance.label }
      : null;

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

<!-- ABSENTS -->
<div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
  <div class="rounded-md border bg-white p-3 shadow-sm">
    <div class="mb-2 text-sm font-medium">Absents sur la séance</div>
    <AbsentsStudents
      absentsStudent={absentsStudents}
      {selectedStudentId}
      on:selectStudent={(e) => loadIndividualStudent(e.detail)}
    />
  </div>

  <div class="rounded-md border bg-white p-3 shadow-sm">
    <div class="mb-2 text-sm font-medium">
      Prochaine séance {#if nextSeance}<span class="text-xs text-slate-500">{nextSeance.label}</span>{/if}
    </div>

    {#if nextSeance}
      <AbsentsStudents
        absentsStudent={nextAbsentsStudents}
        {selectedStudentId}
        on:selectStudent={(e) => loadIndividualStudent(e.detail)}
      />
    {:else}
      <div class="text-sm text-slate-500">Aucune prochaine séance.</div>
    {/if}
  </div>
</div>

<div class="mt-4 rounded-md border border-slate-200 bg-white p-3 shadow-sm">
  <div class="mb-2 text-sm font-medium text-slate-800">
    DS à rattraper — tous groupes
  </div>

  {#if dsGlobalAbsentsStudents.length === 0}
    <div class="text-sm text-slate-500">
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

<IndividualStudent
  student={individualStudent}
  {selectedClass}
  {selectedCourse}
  {selectedSeance}
/>
