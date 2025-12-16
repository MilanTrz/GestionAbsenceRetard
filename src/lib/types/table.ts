export type TableRow = Record<string, unknown>;

export type TableColumn<T extends TableRow = TableRow> = {
	key: keyof T | string;
	label: string;
	headerClass?: string;
	cellClass?: string;
	accessor?: (row: T) => unknown;
	align?: 'left' | 'center' | 'right';
};
