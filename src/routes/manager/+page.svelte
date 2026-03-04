<script lang="ts">
	import Dashboard from './components/Dashboard.svelte';
	import AttendanceGroup from './components/AttendanceGroup.svelte';
	import GlobalStatistics from './components/GlobalStatistics.svelte';
	import Alerts from './components/Alerts.svelte';
	import StudentList from './components/StudentList.svelte';
	import AbsentHistory from './components/AbsentHistory.svelte';
	import ConvocationManagemnt from './components/ConvocationManagemnt.svelte';
</script>

<section class="min-h-screen bg-gray-50 p-6"> 
	<Dashboard />

	<section class="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
		<AttendanceGroup />
		<GlobalStatistics />
	</section>

	<Alerts />

	<StudentList />

	<div class="grid grid-cols-1 gap-6 p-6 md:grid-cols-2 lg:grid-cols-2">
		<AbsentHistory />
		<ConvocationManagemnt />
	</div>
</section>
