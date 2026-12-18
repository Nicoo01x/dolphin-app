import { describe, expect, test } from "bun:test";
import { mergeUncommitted } from "./mergeUncommitted";

describe("mergeUncommitted", () => {
	test("returns nothing when the tree is clean", () => {
		expect(mergeUncommitted([], [])).toEqual([]);
	});

	test("adds the staged and unstaged halves of one path", () => {
		const [file] = mergeUncommitted(
			[{ path: "a.ts", status: "modified", additions: 3, deletions: 1 }],
			[{ path: "a.ts", status: "modified", additions: 2, deletions: 4 }],
		);
		expect(file).toEqual({
			path: "a.ts",
			status: "modified",
			additions: 5,
			deletions: 5,
			hasUnknownCounts: false,
			isStaged: true,
			isUnstaged: true,
		});
	});

	test("marks untracked files whose counts are unknown and sorts by path", () => {
		const files = mergeUncommitted(
			[{ path: "z.ts", status: "added", additions: 1, deletions: 0 }],
			[
				{
					path: "b.png",
					status: "untracked",
					additions: null,
					deletions: null,
				},
			],
		);
		expect(files.map((file) => file.path)).toEqual(["b.png", "z.ts"]);
		expect(files[0]?.hasUnknownCounts).toBe(true);
		expect(files[0]?.isStaged).toBe(false);
	});

	test("keeps the on-disk status when a staged add was edited again", () => {
		const [file] = mergeUncommitted(
			[{ path: "n.ts", status: "added", additions: 10, deletions: 0 }],
			[{ path: "n.ts", status: "deleted", additions: 0, deletions: 10 }],
		);
		expect(file?.status).toBe("deleted");
	});
});
