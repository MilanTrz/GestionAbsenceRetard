import { json } from '@sveltejs/kit';

/**
 * Validate that a required parameter exists
 */
export function validateRequired(
	value: string | null,
	paramName: string
): { valid: true; value: string } | { valid: false; response: Response } {
	if (!value) {
		return {
			valid: false,
			response: json({ error: `${paramName} is required` }, { status: 400 })
		};
	}
	return { valid: true, value };
}

/**
 * Create a standardized error response
 */
export function createErrorResponse(error: unknown, defaultMessage = 'Server error'): Response {
	const message = error instanceof Error ? error.message : String(error);
	console.error('API Error:', message);
	return json({ error: `${defaultMessage}. ${message}` }, { status: 500 });
}

/**
 * Normalize ISO date string to MySQL DATE format (YYYY-MM-DD)
 */
export function toSqlDate(iso?: string | null): string | null {
	if (!iso) return null;
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return null;
	return d.toISOString().slice(0, 10); // YYYY-MM-DD
}

/**
 * Parse and validate pagination parameters
 */
export function parsePagination(url: URL): {
	page: number;
	limit: number;
	offset: number;
} {
	const pageParam = Number.parseInt(url.searchParams.get('page') || '1', 10);
	const limitParam = Number.parseInt(url.searchParams.get('limit') || '10', 10);
	const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
	const limit = Number.isFinite(limitParam) && limitParam > 0 ? limitParam : 10;
	const offset = (page - 1) * limit;

	return { page, limit, offset };
}

/**
 * Create a standardized pagination response
 */
export function createPaginatedResponse<T>(
	data: T[],
	total: number,
	page: number,
	limit: number
) {
	return json({
		data,
		pagination: {
			total,
			page,
			limit,
			pages: Math.ceil(total / limit)
		}
	});
}
