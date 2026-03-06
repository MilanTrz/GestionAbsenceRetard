<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';

	function redirectHome() {
		window.setTimeout(() => {
			goto(resolve('/login'));
		});
	}
	onMount(() => {
		redirectHome();
	});
</script>

<h1>Redirecting...</h1>
