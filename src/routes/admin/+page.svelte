<script lang="ts">
	import MultiYearTracking from '$lib/components/admin/multiYearTracking.svelte';
	import StudentAffectation from '$lib/components/admin/studentAffectation.svelte';
	import TeacherManagerManagement from '$lib/components/admin/teacherManagerManagement.svelte';
	import UserManagement from '$lib/components/admin/userManagement.svelte';
	import SettingsSystem from '$lib/components/admin/settingsSystem.svelte';
	import GlobalStatistics from '$lib/components/admin/globalStatistics.svelte';
	import ImportExportData from '$lib/components/admin/importExportData.svelte';
	import Header from '$lib/components/header.svelte'
</script>
<Header />
<section>
	<div class="min-h-screen bg-gray-50 p-6">
		<div class="grid grid-cols-1 gap-6 lg:grid-cols-3">
			<UserManagement />
			<StudentAffectation />
			<TeacherManagerManagement />
			<MultiYearTracking />
			<SettingsSystem />
			<GlobalStatistics />	
		</div>
		<ImportExportData />
	</div>
</section>
