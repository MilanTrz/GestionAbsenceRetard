<script lang="ts">
	import MultiYearTracking from './components/multiYearTracking.svelte';
	import StudentAffectation from './components/studentAffectation.svelte';
	import TeacherManagerManagement from './components/teacherManagerManagement.svelte';
	import UserManagement from './components/userManagement.svelte';
	import SettingsSystem from './components/settingsSystem.svelte';
	import GlobalStatistics from './components/globalStatistics.svelte';
	import ImportExportData from './components/importExportData.svelte'; 
	import LogsViewer from './components/logsViewers.svelte';
</script>

<section class="overflow-x-hidden">
	<div class="min-h-screen bg-gray-50 p-4 sm:p-6">
		<div
			class="flex flex-col gap-6 overflow-hidden md:grid md:grid-cols-2 lg:flex lg:flex-row lg:flex-nowrap"
		>
			<div class="w-full min-w-0 md:col-span-2 lg:col-auto lg:w-[30%]">
				<MultiYearTracking />
			</div>
			<div class="w-full min-w-0 md:col-span-1 lg:col-auto lg:w-[20%]">
				<SettingsSystem />
			</div>
			<div class="w-full min-w-0 md:col-span-1 lg:col-auto lg:w-[25%]">
				<UserManagement />
			</div>
			<div class="w-full min-w-0 md:col-span-1 lg:col-auto lg:w-[25%]">
				<StudentAffectation />
			</div>
		</div>
		<div class="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
			<TeacherManagerManagement />
			<GlobalStatistics />
		</div>
		<div class="mt-6">
			<ImportExportData />
		</div>
		<div class="mt-6">
			<LogsViewer />
		</div>
	</div>
</section>
