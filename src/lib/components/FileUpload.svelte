<script lang="ts">
	export let file: File | null = null;
	export let accept: string = '.pdf,.jpg,.jpeg,.png,.doc,.docx';
	export let label: string = 'Fichier';
	export let optional: boolean = false;
	export let tooltip: string = '';

	import OptionalLabel from './OptionalLabel.svelte';

	let isDragActive = false;
	let fileInput: HTMLInputElement;

	const onDragOver = (e: DragEvent) => {
		e.preventDefault();
		isDragActive = true;
	};

	const onDragLeave = (e: DragEvent) => {
		e.preventDefault();
		isDragActive = false;
	};

	const onDrop = (e: DragEvent) => {
		e.preventDefault();
		isDragActive = false;
		const dt = e.dataTransfer;
		if (dt && dt.files && dt.files[0]) {
			file = dt.files[0];
		}
	};

	const onFileChange = (e: Event) => {
		const input = e.target as HTMLInputElement;
		if (input.files && input.files[0]) {
			file = input.files[0];
		}
	};

	const triggerFileInput = () => {
		fileInput?.click();
	};
</script>

<div class="space-y-2">
	{#if optional && tooltip}
		<OptionalLabel {label} {tooltip} htmlFor="file-input" />
	{:else}
		<label for="file-input" class="text-sm font-semibold text-slate-700">
			{label}
			{#if !optional}
				<span class="text-rose-600">*</span>
			{/if}
		</label>
	{/if}
	<!-- svelte-ignore a11y-no-noninteractive-tabindex -->
	<!-- svelte-ignore a11y-click-events-have-key-events -->
	<div
		role="button"
		tabindex="0"
		class={`cursor-pointer rounded-xl border-2 border-dashed ${isDragActive ? 'border-slate-400 bg-slate-50' : 'border-slate-200'} p-6 text-center transition hover:border-slate-300 hover:bg-slate-50`}
		on:dragover={onDragOver}
		on:dragleave={onDragLeave}
		on:drop={onDrop}
		on:click={triggerFileInput}
	>
		<div class="flex flex-col items-center gap-2 text-slate-500">
			<i class="fa-solid fa-cloud-arrow-up text-xl"></i>
			<p class="text-sm">Glissez votre fichier ici ou cliquez pour parcourir</p>
			<input
				bind:this={fileInput}
				id="file-input"
				type="file"
				class="hidden"
				on:change={onFileChange}
				{accept}
			/>
			{#if file}
				<p class="text-xs text-slate-600">Sélectionné: {file.name}</p>
			{/if}
		</div>
	</div>
</div>
