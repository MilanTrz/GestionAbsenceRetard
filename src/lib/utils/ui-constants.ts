/**
 * Shared styling constants for status badges
 */
export const statusPills: Record<string, string> = {
	'En attente': 'bg-amber-50 text-amber-700',
	'Justifiée': 'bg-emerald-50 text-emerald-600',
	'Injustifiée': 'bg-rose-50 text-rose-600',
	'Sans justification': 'bg-rose-50 text-rose-600',
	'Approuvée': 'bg-emerald-50 text-emerald-600',
	'Rejetée': 'bg-rose-100 text-rose-700'
};

/**
 * Shared styling constants for type badges
 */
export const typePills: Record<string, string> = {
	Absence: 'bg-rose-50 text-rose-600',
	Retard: 'bg-sky-50 text-sky-700'
};

/**
 * Shared date formatter for full date-time display
 */
export const dateTimeFormatter = new Intl.DateTimeFormat('fr-FR', {
	weekday: 'short',
	day: '2-digit',
	month: 'short',
	year: 'numeric',
	hour: '2-digit',
	minute: '2-digit',
	hour12: false
});

/**
 * Shared date formatter for history view (no year)
 */
export const historyDateFormatter = new Intl.DateTimeFormat('fr-FR', {
	weekday: 'short',
	day: '2-digit',
	month: 'short',
	hour: '2-digit',
	minute: '2-digit',
	hour12: false
});

/**
 * Format date to localized string
 */
export function formatDateTime(value: string | Date): string {
	return dateTimeFormatter.format(new Date(value));
}

/**
 * Format date for history view
 */
export function formatHistoryDate(value: string | Date): string {
	return historyDateFormatter.format(new Date(value));
}
