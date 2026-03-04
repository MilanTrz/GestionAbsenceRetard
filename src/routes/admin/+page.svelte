<script lang="ts">
	import MultiYearTracking from './components/multiYearTracking.svelte';
	import StudentAffectation from './components/studentAffectation.svelte';
	import TeacherManagerManagement from './components/teacherManagerManagement.svelte';
	import UserManagement from './components/userManagement.svelte';
	import SettingsSystem from './components/settingsSystem.svelte';
	import GlobalStatistics from './components/globalStatistics.svelte';
	import ImportExportData from './components/importExportData.svelte';
</script>

<section class="overflow-x-hidden">
	<div class="min-h-screen bg-gray-50 p-4 sm:p-6">
		<div class="flex flex-col gap-6 md:grid md:grid-cols-2 lg:flex lg:flex-row lg:flex-nowrap overflow-hidden">
			<div class="w-full md:col-span-2 lg:w-[30%] lg:col-auto min-w-0">
				<MultiYearTracking />
			</div>
			<div class="w-full md:col-span-1 lg:w-[20%] lg:col-auto min-w-0">
				<SettingsSystem />
			</div>
			<div class="w-full md:col-span-1 lg:w-[25%] lg:col-auto min-w-0">
				<UserManagement />
			</div>
			<div class="w-full md:col-span-1 lg:w-[25%] lg:col-auto min-w-0">
				<StudentAffectation />
			</div>
		</div>
		<div class="grid grid-cols-1 gap-6 lg:grid-cols-2 mt-6">
			<TeacherManagerManagement />
			<GlobalStatistics />
		</div>
		<div class="mt-6">
			<ImportExportData />
		</div>
	</div>
</section>
