<script lang="ts">
  import { onMount } from 'svelte';
  import SelectFilters from '$lib/components/teacher/SelectFilters.svelte';
  import AbsentsStudents from '$lib/components/teacher/AbsentsStudents.svelte';
  import IndividualStudent from '$lib/components/teacher/IndividualStudent.svelte';
  import Card from '$lib/components/Card.svelte';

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

    if (!res.ok) {
      console.error('POST /teacher failed', res.status);
      return;
    }

    const data = await res.json();

    classes = data.classes ?? [];
    selectedClass = data.selectedClassId != null ? String(data.selectedClassId) : selectedClass;

    courses = data.courses ?? [];
    selectedCourse = data.selectedCourseId != null ? String(data.selectedCourseId) : selectedCourse;

    seances = data.seances ?? [];
    selectedSeance = data.selectedSeanceId != null ? String(data.selectedSeanceId) : selectedSeance;

    absentsStudents = data.absentsStudents ?? [];

    nextSeance = data.nextSeance ? { id: String(data.nextSeance.id), label: data.nextSeance.label } : null;
    nextAbsentsStudents = data.nextAbsentsStudents ?? [];

    if (data.individualStudent) {
      individualStudent = data.individualStudent;
    } else {
      individualStudent = {
        id: '',
        userId: '',
        name: 'Aucun étudiant sélectionné',
        classe: '',
        email: '',
        stats: { totalAbsences: 0, unjustifiedAbsences: 0, dsToCatchUp: 0 },
        absences: []
      };
    }
  }

  async function onGroupChange() {
    selectedCourse = '';
    selectedSeance = '';
    selectedStudentId = '';
    await loadTeacher({ classId: selectedClass, courseId: null, seanceId: null, studentId: null });
  }

  async function onCourseChange() {
    selectedSeance = '';
    selectedStudentId = '';
    await loadTeacher({
      classId: selectedClass,
      courseId: selectedCourse || null,
      seanceId: null,
      studentId: null
    });
  }

  async function onSeanceChange() {
    selectedStudentId = '';
    await loadTeacher({
      classId: selectedClass,
      courseId: selectedCourse || null,
      seanceId: selectedSeance || null,
      studentId: null
    });
  }

  async function loadIndividualStudent(studentRow: any) {
    const studentId = studentRow?.idEtudiant ?? studentRow?.id ?? null;
    if (!studentId) return;

    selectedStudentId = String(studentId);

    await loadTeacher({
      classId: selectedClass,
      courseId: selectedCourse || null,
      seanceId: selectedSeance || null,
      studentId: selectedStudentId
    });
  }

  // KPI calc
  $: absentsNowCount = absentsStudents?.length ?? 0;
  $: absentsNextCount = nextAbsentsStudents?.length ?? 0;

  $: totalAbsences = individualStudent?.stats?.totalAbsences ?? 0;
  $: unjustifiedAbsences = individualStudent?.stats?.unjustifiedAbsences ?? 0;
  $: dsToCatchUp = individualStudent?.stats?.dsToCatchUp ?? 0;

  $: unjustifiedRate =
    totalAbsences > 0 ? Math.round((unjustifiedAbsences / totalAbsences) * 100) : 0;

  onMount(async () => {
    await loadTeacher({ classId: null, courseId: null, seanceId: null, studentId: null });
  });
</script>

<SelectFilters
  {classes}
  {courses}
  {seances}
  bind:selectedClass
  bind:selectedCourse
  bind:selectedSeance
  on:groupChange={onGroupChange}
  on:courseChange={onCourseChange}
  on:seanceChange={onSeanceChange}
/>

<div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
  <Card
    label="Absents (séance)"
    value={absentsNowCount}
    comparison={selectedSeance ? 'Séance sélectionnée' : 'Aucune séance sélectionnée'}
    iconClass="fa-solid fa-user-xmark"
    iconBg="bg-slate-50 text-slate-600"
    iconRing="ring-slate-100"
  />

  <Card
    label="Absents (prochaine)"
    value={absentsNextCount}
    comparison={nextSeance ? nextSeance.label : 'Pas de prochaine séance'}
    iconClass="fa-solid fa-calendar-day"
    iconBg="bg-slate-50 text-slate-600"
    iconRing="ring-slate-100"
  />

  <Card
    label="Absences (étudiant)"
    value={totalAbsences}
    comparison={individualStudent?.id ? 'Étudiant sélectionné' : 'Aucun étudiant'}
    iconClass="fa-solid fa-list-check"
    iconBg="bg-slate-50 text-slate-600"
    iconRing="ring-slate-100"
  />

  <Card
    label="Non justifiées"
    value={unjustifiedAbsences}
    comparison={individualStudent?.id ? `${unjustifiedRate}% du total` : '—'}
    iconClass="fa-solid fa-triangle-exclamation"
    iconBg="bg-slate-50 text-slate-600"
    iconRing="ring-slate-100"
    progress={individualStudent?.id ? unjustifiedRate : undefined}
    progressColor="bg-slate-900"
  />

  <Card
    label="DS à rattraper"
    value={dsToCatchUp}
    comparison="À calculer plus tard"
    iconClass="fa-solid fa-file-pen"
    iconBg="bg-slate-50 text-slate-600"
    iconRing="ring-slate-100"
  />
</div>

<div class="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
  <div class="rounded-md border border-slate-200 bg-white p-3 shadow-sm">
    <div class="mb-2 text-sm font-medium text-slate-800">Absents sur la séance sélectionnée</div>

    <AbsentsStudents
      absentsStudent={absentsStudents}
      selectedStudentId={selectedStudentId}
      on:selectStudent={(e) => loadIndividualStudent(e.detail)}
    />
  </div>

  <div class="rounded-md border border-slate-200 bg-white p-3 shadow-sm">
    <div class="mb-2 text-sm font-medium text-slate-800">
      Absents sur la prochaine séance
      {#if nextSeance}
        <span class="ml-2 text-xs font-normal text-slate-500">{nextSeance.label}</span>
      {/if}
    </div>

    {#if !nextSeance}
      <div class="text-sm text-slate-500">Aucune prochaine séance trouvée.</div>
    {:else}
      <AbsentsStudents
        absentsStudent={nextAbsentsStudents}
        selectedStudentId={selectedStudentId}
        on:selectStudent={(e) => loadIndividualStudent(e.detail)}
      />
    {/if}
  </div>
</div>

<div class="mt-4">
  <IndividualStudent
    student={individualStudent}
    {selectedClass}
    {selectedCourse}
    {selectedSeance}
    on:selectStudent={(e) => {
      selectedStudentId = String(e.detail.idEtudiant);
      loadTeacher({
        classId: selectedClass,
        courseId: selectedCourse || null,
        seanceId: selectedSeance || null,
        studentId: selectedStudentId
      });
    }}
  />
</div>
