import { describe, expect, it } from "bun:test";
import { toggleAssignee, withIssueAssignees } from "./githubIssueAssignees";

describe("toggleAssignee", () => {
	it("adds a missing login and removes a present one in any case", () => {
		expect(toggleAssignee(["ana"], "bo")).toEqual(["ana", "bo"]);
		expect(toggleAssignee(["Ana", "bo"], "ana")).toEqual(["bo"]);
	});
});

describe("withIssueAssignees", () => {
	const page = {
		totalCount: 2,
		issues: [
			{ projectId: "p1", issueNumber: 1, assignees: [] },
			{ projectId: "p2", issueNumber: 1, assignees: ["ana"] },
		],
	};

	it("replaces the assignees of the matching issue only", () => {
		const next = withIssueAssignees(page, { projectId: "p2", issueNumber: 1 }, [
			"bo",
		]);
		expect(next?.issues[1]?.assignees).toEqual(["bo"]);
		expect(next?.issues[0]).toBe(page.issues[0]);
		expect(next?.totalCount).toBe(2);
	});

	it("keeps the same page when the issue is not on it", () => {
		expect(
			withIssueAssignees(page, { projectId: "p3", issueNumber: 1 }, []),
		).toBe(page);
		expect(
			withIssueAssignees(null, { projectId: "p1", issueNumber: 1 }, []),
		).toBe(null);
	});
});
