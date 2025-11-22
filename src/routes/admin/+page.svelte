<script lang="ts">
	import MultiYearTracking from '$lib/components/admin/multiYearTracking.svelte';
	import StudentAffectation from '$lib/components/admin/studentAffectation.svelte';
	import TeacherManagerManagement from '$lib/components/admin/teacherManagerManagement.svelte';
	import UserManagement from '$lib/components/admin/userManagement.svelte';
</script>
<section>
	<div class="min-h-screen bg-gray-50 p-6">
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <UserManagement />
    <StudentAffectation />
    <TeacherManagerManagement />
    <MultiYearTracking />
  </div>
</div>
</section>
