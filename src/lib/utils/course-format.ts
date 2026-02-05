export type CourseLike = {
	courseName?: string;
	isEvaluation?: boolean;
};

type CourseSummaryOptions = {
	fallbackName?: string;
	maxVisible?: number | null;
	includeCounts?: boolean;
};

type CourseSummary = {
	labels: string[];
	extraTypeCount: number;
	extraCourseCount: number;
	evaluationCount: number;
};

export const summarizeCourses = (
	courses: CourseLike[],
	options: CourseSummaryOptions = {}
): CourseSummary => {
	const fallbackName = options.fallbackName || 'Cours';
	const includeCounts = options.includeCounts !== false;
	const maxVisible = options.maxVisible ?? null;
	const sourceCourses = courses.length > 0 ? courses : [{ courseName: fallbackName }];

	const courseCounts = sourceCourses.reduce((acc, course) => {
		const name = course.courseName || fallbackName;
		acc.set(name, (acc.get(name) || 0) + 1);
		return acc;
	}, new Map<string, number>());

	const entries = Array.from(courseCounts.entries());
	const labelsAll = entries.map(([courseName, count]) => {
		if (!includeCounts) return courseName;
		return count > 1 ? `${count} x ${courseName}` : courseName;
	});

	const evaluationCount = courses.filter((course) => course.isEvaluation).length;

	if (maxVisible !== null && labelsAll.length > maxVisible) {
		const remainingEntries = entries.slice(maxVisible);
		const extraCourseCount = remainingEntries.reduce((sum, [, count]) => sum + count, 0);
		return {
			labels: labelsAll.slice(0, maxVisible),
			extraTypeCount: labelsAll.length - maxVisible,
			extraCourseCount,
			evaluationCount
		};
	}

	return { labels: labelsAll, extraTypeCount: 0, extraCourseCount: 0, evaluationCount };
};
