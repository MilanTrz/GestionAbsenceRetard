import { describe, expect, it } from 'vitest';

import {
	createErrorResponse,
	createPaginatedResponse,
	parsePagination,
	toSqlDate,
	validateRequired
} from './api-helpers';

describe('api-helpers', () => {
	it('validateRequired returns error response when value is missing', async () => {
		const result = validateRequired(null, 'studentId');
		expect(result.valid).toBe(false);
		if (!result.valid) {
			expect(result.response.status).toBe(400);
			const body = await result.response.json();
			expect(body).toEqual({ error: 'studentId is required' });
		}
	});

	it('validateRequired returns value when present', () => {
		const result = validateRequired('42', 'studentId');
		expect(result).toEqual({ valid: true, value: '42' });
	});

	it('toSqlDate normalizes ISO strings', () => {
		expect(toSqlDate('2024-03-01T12:00:00.000Z')).toBe('2024-03-01');
		expect(toSqlDate('not-a-date')).toBeNull();
		expect(toSqlDate()).toBeNull();
	});

	it('parsePagination returns page, limit, offset with defaults', () => {
		const url = new URL('https://example.test/api?page=2&limit=25');
		const result = parsePagination(url);

		expect(result).toEqual({ page: 2, limit: 25, offset: 25 });

		const fallback = parsePagination(new URL('https://example.test/api?page=-2'));
		expect(fallback).toEqual({ page: 1, limit: 10, offset: 0 });
	});

	it('createPaginatedResponse returns pagination metadata', async () => {
		const response = createPaginatedResponse(['a', 'b'], 45, 2, 10);
		expect(response.status).toBe(200);
		const body = await response.json();
		expect(body).toEqual({
			data: ['a', 'b'],
			pagination: { total: 45, page: 2, limit: 10, pages: 5 }
		});
	});

	it('createErrorResponse wraps errors with status 500', async () => {
		const response = createErrorResponse(new Error('boom'), 'Server error');
		expect(response.status).toBe(500);
		const body = await response.json();
		expect(body).toEqual({ error: 'Server error. boom' });
	});
});
