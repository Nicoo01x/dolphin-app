import { describe, expect, it } from "bun:test";
import {
	getSnoozePresets,
	partitionSidebarWorkspacesBySnooze,
	shouldWakeWorkspace,
	snoozeStart,
} from "./workspaceSnooze";

const quiet = {
	bindings: new Map(),
	statuses: new Map(),
	status: null,
	reportedAt: null,
};

describe("getSnoozePresets", () => {
	it("offers three hours, tomorrow and Monday morning", () => {
		const now = new Date(2026, 11, 30, 23, 15); // Wednesday
		expect(getSnoozePresets(now)).toEqual([
			{ id: "later", until: new Date(2026, 11, 31, 2, 15).getTime() },
			{ id: "tomorrow", until: new Date(2026, 11, 31, 9).getTime() },
			{ id: "monday", until: new Date(2027, 0, 4, 9).getTime() },
		]);
	});

	it("does not repeat Monday on a Sunday", () => {
		const ids = getSnoozePresets(new Date(2027, 0, 3, 12)).map(({ id }) => id);
		expect(ids).toEqual(["later", "tomorrow"]);
	});

	it("means next week's Monday on a Monday", () => {
		const monday = getSnoozePresets(new Date(2027, 0, 4, 8)).at(-1);
		expect(monday?.until).toBe(new Date(2027, 0, 11, 9).getTime());
	});
});

describe("partitionSidebarWorkspacesBySnooze", () => {
	it("orders by return time, undated last", () => {
		const { snoozed, awake } = partitionSidebarWorkspacesBySnooze([
			{ id: "undated", snooze: { at: 0, until: null } },
			{ id: "awake", snooze: null },
			{ id: "late", snooze: { at: 0, until: 20 } },
			{ id: "soon", snooze: { at: 0, until: 10 } },
		]);
		expect(snoozed.map(({ id }) => id)).toEqual(["soon", "late", "undated"]);
		expect(awake.map(({ id }) => id)).toEqual(["awake"]);
	});
});

describe("snoozeStart", () => {
	it("counts in the host's clock when an agent has run", () => {
		const bindings = [{ lastEventAt: 40 }, { lastEventAt: 70 }];
		expect(snoozeStart(bindings, null, 9000)).toBe(70);
		expect(snoozeStart([], 55, 9000)).toBe(55);
		expect(snoozeStart([], null, 9000)).toBe(9000);
	});
});

describe("shouldWakeWorkspace", () => {
	const snooze = { at: 100, until: 500 };
	const withTerminal = (
		status: "permission" | "failed" | "review",
		at: number,
	) => ({
		...quiet,
		status,
		bindings: new Map([["terminal", { lastEventAt: at }]]),
		statuses: new Map([["terminal", status]]),
	});

	it("wakes when its time is up", () => {
		expect(shouldWakeWorkspace(snooze, quiet, 499)).toBe(false);
		expect(shouldWakeWorkspace(snooze, undefined, 500)).toBe(true);
		expect(shouldWakeWorkspace({ at: 100, until: null }, quiet, 1e15)).toBe(
			false,
		);
	});

	it("wakes early for a question or an error raised afterwards", () => {
		expect(
			shouldWakeWorkspace(snooze, withTerminal("permission", 101), 200),
		).toBe(true);
		expect(shouldWakeWorkspace(snooze, withTerminal("failed", 101), 200)).toBe(
			true,
		);
	});

	it("sleeps through what was already there and finished turns", () => {
		expect(
			shouldWakeWorkspace(snooze, withTerminal("permission", 100), 200),
		).toBe(false);
		expect(shouldWakeWorkspace(snooze, withTerminal("review", 101), 200)).toBe(
			false,
		);
	});

	it("reads a cloud workspace's own report", () => {
		const reported = { ...quiet, status: "permission" as const };
		expect(
			shouldWakeWorkspace(snooze, { ...reported, reportedAt: 101 }, 200),
		).toBe(true);
		expect(
			shouldWakeWorkspace(snooze, { ...reported, reportedAt: 99 }, 200),
		).toBe(false);
	});
});
