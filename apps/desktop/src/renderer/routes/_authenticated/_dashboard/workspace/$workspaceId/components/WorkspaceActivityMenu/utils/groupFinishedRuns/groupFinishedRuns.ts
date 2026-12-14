import type { FinishedSubagent } from "../../stores/activityPanelStore";

export type FinishedRunGroup = { entry: FinishedSubagent; runs: number };

/** Folds runs that read the same into one row; `finished` is newest first, so each row keeps its latest run. */
export function groupFinishedRuns(
	finished: readonly FinishedSubagent[],
	sourceOf: (terminalId: string) => string | undefined,
): FinishedRunGroup[] {
	const groups = new Map<string, FinishedRunGroup>();
	for (const entry of finished) {
		const id = `${entry.name}\u0000${sourceOf(entry.terminalId) ?? ""}`;
		const group = groups.get(id);
		if (group) group.runs += 1;
		else groups.set(id, { entry, runs: 1 });
	}
	return [...groups.values()];
}
