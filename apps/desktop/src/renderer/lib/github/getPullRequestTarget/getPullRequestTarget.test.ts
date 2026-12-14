import { describe, expect, it } from "bun:test";
import { getPullRequestTarget } from "./getPullRequestTarget";

const projects = [
	{ projectKey: "other", repoOwner: "other", repoName: "repo" },
	{ projectKey: "matching", repoOwner: "Nicoo01x", repoName: "dolphin-app" },
];
const ref = { repoFullName: "Nicoo01x/dolphin-app", number: 42 };

describe("getPullRequestTarget", () => {
	it.each([
		"",
		"/",
		"/files",
		"/commits/abc",
		"/checks",
		"?x=1#discussion_r42",
	])("matches PR pages and subpages: %s", (suffix) => {
		expect(
			getPullRequestTarget(
				`https://github.com/Nicoo01x/dolphin-app/pull/42${suffix}`,
				projects,
			),
		).toEqual({ ref, projectId: "matching" });
	});

	it("matches the project case-insensitively and keeps the URL's spelling", () => {
		expect(
			getPullRequestTarget(
				"https://github.com/Nicoo01x/dolphin-app/pull/42",
				projects,
			),
		).toEqual({
			ref: { repoFullName: "Nicoo01x/dolphin-app", number: 42 },
			projectId: "matching",
		});
	});

	it.each([
		"about:blank",
		"https://github.com/Nicoo01x/dolphin-app/issues/42",
		"https://github.com/Nicoo01x/dolphin-app/pulls",
		"https://github.com/Nicoo01x/dolphin-app/pull/new",
		"https://github.com/Nicoo01x/dolphin-app/pull/42oops",
		"https://github.com.evil.com/Nicoo01x/dolphin-app/pull/42",
		"https://example.com/Nicoo01x/dolphin-app/pull/42",
	])("is not a pull request: %s", (url) => {
		expect(getPullRequestTarget(url, projects)).toBeNull();
	});

	it("names the pull request even when no project has its repository", () => {
		expect(
			getPullRequestTarget(
				"https://github.com/untracked/repo/pull/42",
				projects,
			),
		).toEqual({
			ref: { repoFullName: "untracked/repo", number: 42 },
			projectId: null,
		});
		expect(
			getPullRequestTarget(
				"https://github.com/Nicoo01x/dolphin-app/pull/42",
				[],
			),
		).toEqual({ ref, projectId: null });
	});
});
