import { describe, expect, it } from 'vitest';

import { summarizeCourses } from './course-format';

describe('summarizeCourses', () => {
	it('aggregates duplicates and counts evaluations', () => {
		const result = summarizeCourses([
			{ courseName: 'Math' },
			{ courseName: 'Math' },
			{ courseName: 'Dev', isEvaluation: true }
		]);

		expect(result.labels).toEqual(['2 x Math', 'Dev']);
		expect(result.extraTypeCount).toBe(0);
		expect(result.extraCourseCount).toBe(0);
		expect(result.evaluationCount).toBe(1);
	});

	it('uses fallback when list is empty', () => {
		const result = summarizeCourses([]);

		expect(result.labels).toEqual(['Cours']);
		expect(result.extraTypeCount).toBe(0);
		expect(result.extraCourseCount).toBe(0);
		expect(result.evaluationCount).toBe(0);
	});

	it('respects maxVisible and returns extra counts', () => {
		const result = summarizeCourses(
			[
				{ courseName: 'Math' },
				{ courseName: 'Dev' },
				{ courseName: 'SQL' },
				{ courseName: 'Math' }
			],
			{ maxVisible: 2 }
		);

		expect(result.labels).toEqual(['2 x Math', 'Dev']);
		expect(result.extraTypeCount).toBe(1);
		expect(result.extraCourseCount).toBe(1);
	});

	it('omits counts when includeCounts is false', () => {
		const result = summarizeCourses(
			[{ courseName: 'Math' }, { courseName: 'Math' }],
			{ includeCounts: false }
		);

		expect(result.labels).toEqual(['Math']);
	});
});
