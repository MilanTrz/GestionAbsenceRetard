<script lang="ts">
	import type { TableColumn, TableRow } from '$lib/types/table';

	export let columns: TableColumn[] = [];
	export let rows: TableRow[] = [];
	export let caption: string | undefined = undefined;
	export let striped = true;
	export let headerTextClass =
		'text-left text-xs font-semibold tracking-wide text-slate-500 uppercase';
	export let cellTextClass = 'text-sm text-slate-700';
	export let tableClass = '';
	export let rowClass: ((row: TableRow, index: number) => string) | undefined = undefined;

	const alignClass = (align: TableColumn['align']) => {
		if (align === 'center') return 'text-center';
		if (align === 'right') return 'text-right';
		return 'text-left';
	};

	const resolveValue = (row: TableRow, column: TableColumn) => {
		if (column.accessor) {
			return column.accessor(row);
		}

		const key = column.key as keyof typeof row;
		return row[key];
	};

	const hasCustomCellSlot = !!$$slots?.cell;
</script>

<div class="overflow-x-auto">
	<table class={`w-full border-separate border-spacing-0 ${tableClass}`}>
		{#if caption}
			<caption class="sr-only">{caption}</caption>
		{/if}
		<thead>
			<tr>
				{#each columns as column}
					<th
						class={`px-6 py-3 ${headerTextClass} ${column.headerClass ?? ''} ${alignClass(column.align)}`.trim()}
					>
						{column.label}
					</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each rows as row, index}
				{@const customRowClass = rowClass ? rowClass(row, index) : ''}
				<tr
					class={`text-sm ${
						striped ? (index % 2 === 0 ? 'bg-slate-50/60' : 'bg-white') : 'bg-white'
					} text-slate-700 ${customRowClass}`.trim()}
				>
					{#each columns as column}
						{@const cellValue = resolveValue(row, column)}
						<td
							class={`px-6 py-4 ${cellTextClass} ${column.cellClass ?? ''} ${alignClass(column.align)}`.trim()}
						>
							{#if hasCustomCellSlot}
								<slot name="cell" {row} {column} {index} value={cellValue}>
									<span>{cellValue ?? '—'}</span>
								</slot>
							{:else}
								<span>{cellValue ?? '—'}</span>
							{/if}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>
