import { formatDateTime } from "@dolphin/i18n/format";
import type { PaneStatus } from "shared/tabs-types";

export interface WorkspaceSnooze {
	/** The last agent event when it was put off, in the host's clock. */
	at: number;
	/** Null = until the user brings it back. */
	until: number | null;
}

export interface SnoozePreset {
	id: "later" | "tomorrow" | "monday";
	until: number;
}

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const MORNING_HOUR = 9;
const MONDAY = 1;

function morningIn(now: Date, days: number): Date {
	return new Date(
		now.getFullYear(),
		now.getMonth(),
		now.getDate() + days,
		MORNING_HOUR,
	);
}

export function getSnoozePresets(now = new Date()): SnoozePreset[] {
	const tomorrow = morningIn(now, 1);
	const presets: SnoozePreset[] = [
		{ id: "later", until: now.getTime() + 3 * HOUR_MS },
		{ id: "tomorrow", until: tomorrow.getTime() },
	];
	// On a Sunday, Monday is already "tomorrow".
	if (tomorrow.getDay() !== MONDAY) {
		const daysToMonday = (MONDAY - now.getDay() + 7) % 7 || 7;
		presets.push({
			id: "monday",
			until: morningIn(now, daysToMonday).getTime(),
		});
	}
	return presets;
}

/** "9:00 AM" today, "Mon 9:00 AM" this week, "Jan 12" beyond it. */
export function formatSnoozeUntil(until: number, now = new Date()): string {
	const date = new Date(until);
	if (date.toDateString() === now.toDateString()) {
		return formatDateTime(date, { hour: "numeric", minute: "2-digit" });
	}
	if (until - now.getTime() < 6 * DAY_MS) {
		return formatDateTime(date, {
			weekday: "short",
			hour: "numeric",
			minute: "2-digit",
		});
	}
	return formatDateTime(date, { month: "short", day: "numeric" });
}

/** Soonest to return first; the ones with no date go last. */
export function partitionSidebarWorkspacesBySnooze<
	Workspace extends { snooze: WorkspaceSnooze | null },
>(workspaces: Workspace[]): { snoozed: Workspace[]; awake: Workspace[] } {
	const snoozed: Workspace[] = [];
	const awake: Workspace[] = [];
	for (const workspace of workspaces) {
		(workspace.snooze ? snoozed : awake).push(workspace);
	}
	const returnsAt = (workspace: Workspace) =>
		workspace.snooze?.until ?? Number.MAX_SAFE_INTEGER;
	snoozed.sort((left, right) => returnsAt(left) - returnsAt(right));
	return { snoozed, awake };
}

/**
 * Where a snooze starts counting. Agent events carry their host's clock, which
 * may not agree with this one, so it is the last event seen when there is one.
 */
export function snoozeStart(
	bindings: Iterable<{ lastEventAt: number }>,
	reportedAt: number | null,
	now = Date.now(),
): number {
	let last = reportedAt ?? 0;
	for (const { lastEventAt } of bindings) last = Math.max(last, lastEventAt);
	return last || now;
}

interface SnoozedAgentState {
	bindings: ReadonlyMap<string, { lastEventAt: number }>;
	statuses: ReadonlyMap<string, PaneStatus>;
	status: PaneStatus | null;
	reportedAt: number | null;
}

function blocksUser(status: PaneStatus | null | undefined): boolean {
	return status === "permission" || status === "failed";
}

/**
 * True when its time is up, or when an agent got stuck on the user after the
 * snooze. A finished turn does not count: that is what the user put off.
 */
export function shouldWakeWorkspace(
	snooze: WorkspaceSnooze,
	agents: SnoozedAgentState | undefined,
	now: number,
): boolean {
	if (snooze.until !== null && snooze.until <= now) return true;
	if (!agents) return false;
	for (const [terminalId, status] of agents.statuses) {
		const lastEventAt = agents.bindings.get(terminalId)?.lastEventAt ?? 0;
		if (blocksUser(status) && lastEventAt > snooze.at) return true;
	}
	return blocksUser(agents.status) && (agents.reportedAt ?? 0) > snooze.at;
}
