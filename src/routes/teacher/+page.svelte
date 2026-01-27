<script lang="ts">
  import { onMount } from 'svelte';
  import SelectClasses from '$lib/components/teacher/SelectClasses.svelte';
  import AbsentsStudents from '$lib/components/teacher/AbsentsStudents.svelte';

  let classes: { id: string; label: string }[] = [];
  let selectedClass = '';
  let absentsStudents: any[] = [];

  let initialized = false;
  let suppressReload = false;

  async function loadTeacher(classId: string | null = null) {
    const res = await fetch('/teacher', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ classId })
    });

    const data = await res.json();
    classes = data.classes ?? [];

    if (classId == null) {
      suppressReload = true;
      selectedClass = data.selectedClassId ?? '';
      suppressReload = false;
    }

    absentsStudents = data.absentsStudents ?? [];
  }
  $: if (initialized && selectedClass && !suppressReload) {
    loadTeacher(selectedClass);
  }

  onMount(async () => {
    await loadTeacher(null);
    initialized = true;
  });
</script>

<SelectClasses {classes} bind:selectedClass />
<AbsentsStudents students={absentsStudents} />
