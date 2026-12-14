import { expect, test } from "bun:test";
import { groupFinishedRuns } from "./groupFinishedRuns";

const run = (key: string, name: string, terminalId = "t1") => ({
	key,
	name,
	terminalId,
	taskId: key,
});

test("folds same-named runs into the newest one and counts them", () => {
	const groups = groupFinishedRuns(
		[run("c", "Review"), run("b", "Build"), run("a", "Review")],
		() => undefined,
	);
	expect(groups.map((g) => [g.entry.key, g.runs])).toEqual([
		["c", 2],
		["b", 1],
	]);
});

test("keeps same names apart when their sources differ", () => {
	const groups = groupFinishedRuns(
		[run("b", "Review", "t2"), run("a", "Review", "t1")],
		(terminalId) => terminalId,
	);
	expect(groups).toHaveLength(2);
});
