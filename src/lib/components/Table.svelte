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
	export let tableWrapperClass = '';
	export let emptyMessage = 'Aucune donnée disponible';
	export let rowClass: ((row: TableRow, index: number) => string) | undefined = undefined;
	export let footerClass = 'px-6 py-4';

	// Renderer functions - optional alternatives to slots
	export let cellRenderer:
		| ((row: TableRow, column: TableColumn, value: unknown, index: number) => string)
		| undefined = undefined;
	export let headerRenderer: ((column: TableColumn) => string) | undefined = undefined;
	export let emptyRenderer: (() => string) | undefined = undefined;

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

	const hasCellSlot = !!$$slots?.cell;
	const hasHeaderSlot = !!$$slots?.header;
	const hasEmptySlot = !!$$slots?.empty;
	const hasFooterSlot = !!$$slots?.footer;
</script>

<div class={`overflow-x-auto ${tableWrapperClass}`.trim()}>
	<table class={`w-full border-separate border-spacing-0 ${tableClass}`.trim()}>
		{#if caption}
			<caption class="sr-only">{caption}</caption>
		{/if}
		<thead>
			<tr>
				{#each columns as column}
					<th
						class={`px-6 py-3 ${headerTextClass} ${column.headerClass ?? ''} ${alignClass(column.align)}`.trim()}
					>
						{#if headerRenderer}
							{@html headerRenderer(column)}
						{:else if hasHeaderSlot}
							<slot name="header" {column}>
								{column.label}
							</slot>
						{:else}
							{column.label}
						{/if}
					</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#if rows.length === 0}
				<tr>
					<td
						colspan={Math.max(columns.length, 1)}
						class="px-6 py-10 text-center text-sm text-slate-500"
					>
						{#if emptyRenderer}
							{@html emptyRenderer()}
						{:else if hasEmptySlot}
							<slot name="empty" />
						{:else}
							{emptyMessage}
						{/if}
					</td>
				</tr>
			{:else}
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
								{#if cellRenderer}
									{@html cellRenderer(row, column, cellValue, index)}
								{:else if hasCellSlot}
									<slot name="cell" {row} {column} {index} value={cellValue}>
										<span>{cellValue ?? '-'}</span>
									</slot>
								{:else}
									<span>{cellValue ?? '-'}</span>
								{/if}
							</td>
						{/each}
					</tr>
				{/each}
			{/if}
		</tbody>
		{#if hasFooterSlot}
			<tfoot>
				<tr>
					<td colspan={Math.max(columns.length, 1)} class={footerClass}>
						<slot name="footer" />
					</td>
				</tr>
			</tfoot>
		{/if}
	</table>
</div>
