import { describe, expect, it, vi } from 'vitest';

import {
	calculateAttendancePercent,
	formatFrenchDate,
	getAcademicYearDateRange,
	getAttendanceRateQuery,
	getCurrentAcademicYear,
	getSemesterDateRange
} from './attendance-helpers';

describe('attendance-helpers', () => {
	it('computes academic year from current date', () => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date('2024-09-15T00:00:00Z'));
		expect(getCurrentAcademicYear()).toEqual({ year: 2024, nextYear: 2025 });

		vi.setSystemTime(new Date('2024-02-01T00:00:00Z'));
		expect(getCurrentAcademicYear()).toEqual({ year: 2023, nextYear: 2024 });
		vi.useRealTimers();
	});

	it('returns date ranges for academic year and semesters', () => {
		expect(getAcademicYearDateRange(2023)).toEqual({
			start: '2023-09-01',
			end: '2024-09-01'
		});

		expect(getSemesterDateRange(1, 2023)).toEqual({
			start: '2023-09-01',
			end: '2024-02-01'
		});

		expect(getSemesterDateRange(2, 2023)).toEqual({
			start: '2024-02-01',
			end: '2024-09-01'
		});
	});

	it('calculates attendance percent', () => {
		expect(calculateAttendancePercent(0, 0)).toBe(0);
		expect(calculateAttendancePercent(10, 3)).toBe(70);
	});

	it('builds attendance rate query fragments', () => {
		const query = getAttendanceRateQuery();
		expect(query.select).toContain('totalSessions');
		expect(query.baseFrom).toContain('FROM SEANCE');
		expect(query.joinAbsence).toContain('LEFT JOIN ABSENCE');
	});

	it('formats French date from Date object', () => {
		const date = new Date('2024-03-05T12:00:00Z');
		const expected = date.toLocaleDateString('fr-FR');
		expect(formatFrenchDate(date)).toBe(expected);
	});
});
