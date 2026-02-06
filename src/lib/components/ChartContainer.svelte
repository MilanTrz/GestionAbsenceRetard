<script lang="ts">
	import { onMount } from 'svelte';
	import { Chart, registerables } from 'chart.js';

	Chart.register(...registerables);

	export let type: 'line' | 'doughnut' | 'bar' = 'line';
	export let data: any;
	export let options: any = {};
	export let height: string = 'h-64';

	let chartContainer: HTMLDivElement;
	let chart: Chart | null = null;

	const initChart = () => {
		if (chart) {
			chart.destroy();
		}

		if (!chartContainer || !data) return;

		const canvas = document.createElement('canvas');
		chartContainer.innerHTML = '';
		chartContainer.appendChild(canvas);

		chart = new Chart(canvas, {
			type,
			data,
			options: {
				responsive: true,
				maintainAspectRatio: type === 'doughnut' ? false : true,
				...options
			}
		});
	};

	onMount(() => {
		initChart();

		return () => {
			if (chart) {
				chart.destroy();
			}
		};
	});
</script>

<div class={height} bind:this={chartContainer}></div>
