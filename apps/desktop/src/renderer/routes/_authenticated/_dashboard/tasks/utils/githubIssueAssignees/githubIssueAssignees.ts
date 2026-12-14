export function toggleAssignee(current: string[], login: string): string[] {
	const key = login.toLowerCase();
	return current.some((existing) => existing.toLowerCase() === key)
		? current.filter((existing) => existing.toLowerCase() !== key)
		: [...current, login];
}

interface IssuesPageLike {
	issues: { projectId: string; issueNumber: number; assignees?: string[] }[];
}

/** The page with one issue's assignees replaced; the same page when absent. */
export function withIssueAssignees<TPage extends IssuesPageLike>(
	page: TPage | null | undefined,
	target: { projectId: string; issueNumber: number },
	assignees: string[],
): TPage | null | undefined {
	if (!page) return page;
	const index = page.issues.findIndex(
		(issue) =>
			issue.projectId === target.projectId &&
			issue.issueNumber === target.issueNumber,
	);
	if (index === -1) return page;
	return {
		...page,
		issues: page.issues.map((issue, i) =>
			i === index ? { ...issue, assignees } : issue,
		),
	};
}
