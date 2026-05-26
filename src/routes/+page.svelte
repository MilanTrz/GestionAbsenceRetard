<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';

	const isVitest =
		typeof ((import.meta as unknown as { vitest?: unknown }).vitest) !== 'undefined' ||
		typeof (globalThis as { __vitest?: unknown }).__vitest !== 'undefined';

	function redirectHome() {
		window.setTimeout(() => {
			try {
				if (typeof window !== 'undefined' && window.location) {
					window.location.href = resolve('/login');
				}
			} catch {
				// ignore navigation errors in test environments
			}
		});
	}
	onMount(() => {
		if (!isVitest) redirectHome();
	});
</script>

<h1>Redirecting...</h1>
