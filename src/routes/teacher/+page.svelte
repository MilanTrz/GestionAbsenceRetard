<script lang="ts">
  import { onMount } from 'svelte';
  import SelectClasses from '$lib/components/teacher/SelectClasses.svelte';
  import AbsentsStudents from '$lib/components/teacher/AbsentsStudents.svelte';
  import IndividualStudent from '$lib/components/teacher/IndividualStudent.svelte';

  let classes: { id: string; label: string }[] = [];
  let selectedClass = '';

  let absentsStudents: any[] = [];
  let selectedStudentId = '';

  let individualStudent: any = {
    id: '',
    name: 'Aucun étudiant sélectionné',
    classe: '',
    email: '',
    stats: { totalAbsences: 0, unjustifiedAbsences: 0, dsToCatchUp: 0 },
    absences: []
  };

  async function loadTeacher(classId: string | null = null, studentId: string | null = null) {
    const res = await fetch('/teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ classId, studentId })
    });

    if (!res.ok) {
      console.error('POST /teacher failed', res.status);
      return;
    }

    const data = await res.json();

    classes = data.classes ?? [];
    selectedClass = data.selectedClassId ?? selectedClass;

    absentsStudents = data.absentsStudents ?? [];

    // si le serveur renvoie l'individu, on le prend
    if (data.individualStudent) {
      individualStudent = data.individualStudent;
      // important: selectedStudentId doit etre l'id ETUDIANT, pas l'id utilisateur
      selectedStudentId = String(studentId ?? absentsStudents?.[0]?.idEtudiant ?? '');
    }
  }

  async function handleChange() {
    if (!selectedClass) return;

    // reset l'affichage individuel quand on change de classe
    selectedStudentId = '';
    individualStudent = {
      id: '',
      name: 'Aucun étudiant sélectionné',
      classe: '',
      email: '',
      stats: { totalAbsences: 0, unjustifiedAbsences: 0, dsToCatchUp: 0 },
      absences: []
    };

    // recharge la classe (le serveur prendra le premier absent si tu n'envoies pas studentId)
    await loadTeacher(selectedClass, null);

    // si tu veux forcer l'affichage du premier absent automatiquement:
    if (absentsStudents.length > 0) {
      selectedStudentId = String(absentsStudents[0].idEtudiant ?? absentsStudents[0].id ?? '');
      if (selectedStudentId) {
        await loadTeacher(selectedClass, selectedStudentId);
      }
    }
  }

  async function loadIndividualStudent(studentRow: any) {
    const studentId = studentRow?.idEtudiant ?? studentRow?.id ?? null;
    if (!studentId) return;

    selectedStudentId = String(studentId);
    await loadTeacher(selectedClass, selectedStudentId);
  }

  onMount(async () => {
    await loadTeacher(null, null);

    if (absentsStudents.length > 0) {
      selectedStudentId = String(absentsStudents[0].idEtudiant ?? absentsStudents[0].id ?? '');
      if (selectedStudentId) {
        await loadTeacher(selectedClass, selectedStudentId);
      }
    }
  });
</script>

<SelectClasses {classes} bind:selectedClass on:change={handleChange} />

<AbsentsStudents
  absentsStudent={absentsStudents}
  selectedStudentId={selectedStudentId}
  on:selectStudent={(e) => loadIndividualStudent(e.detail)}
/>

<IndividualStudent student={individualStudent} />
