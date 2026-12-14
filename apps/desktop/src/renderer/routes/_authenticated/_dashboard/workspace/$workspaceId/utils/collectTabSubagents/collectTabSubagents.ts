import type { Tab } from "@dolphin/panes";
import type { FinishedSubagent } from "../../components/WorkspaceActivityMenu/stores/activityPanelStore";
import type { ChatPaneData, PaneViewerData } from "../../types";
import {
	type AgentBinding,
	type AgentWork,
	collectAgentWork,
} from "../collectAgentWork";

export type TabSubagent = {
	key: string;
	name: string;
	terminalId: string;
	taskId: string;
	running: boolean;
	nested: number;
};

function chatTerminalIds(tab: Tab<PaneViewerData>): Set<string> {
	const ids = new Set<string>();
	for (const pane of Object.values(tab.panes)) {
		if (pane.kind !== "chat-v3") continue;
		const { terminalId } = pane.data as Partial<ChatPaneData>;
		if (terminalId) ids.add(terminalId);
	}
	return ids;
}

/** The chat subagents each tab holds, running ones first. Tabs without any are left out. */
export function collectTabSubagents(
	tabs: readonly Tab<PaneViewerData>[],
	running: readonly AgentWork[],
	finished: readonly FinishedSubagent[],
): Map<string, TabSubagent[]> {
	const byTab = new Map<string, TabSubagent[]>();
	for (const tab of tabs) {
		const terminalIds = chatTerminalIds(tab);
		if (terminalIds.size === 0) continue;
		const live = running
			.filter(
				(work) =>
					work.kind === "subagent" &&
					work.sessionId !== undefined &&
					terminalIds.has(work.terminalId),
			)
			.map((work) => ({
				key: work.key,
				name: work.name,
				terminalId: work.terminalId,
				taskId: work.taskId,
				running: true,
				nested: work.nested,
			}));
		const liveKeys = new Set(live.map((item) => item.key));
		const done = finished
			.filter(
				(entry) =>
					entry.sessionId !== undefined &&
					terminalIds.has(entry.terminalId) &&
					!liveKeys.has(entry.key),
			)
			.map((entry) => ({
				key: entry.key,
				name: entry.name,
				terminalId: entry.terminalId,
				taskId: entry.taskId,
				running: false,
				nested: 0,
			}));
		const subagents = [...live, ...done];
		if (subagents.length > 0) byTab.set(tab.id, subagents);
	}
	return byTab;
}

/** {@link collectTabSubagents} from the host's agent bindings, running subagents only. */
export function collectLiveTabSubagents(
	tabs: readonly Tab<PaneViewerData>[],
	bindings: ReadonlyMap<string, AgentBinding>,
): Map<string, TabSubagent[]> {
	const work = collectAgentWork(bindings.values());
	return collectTabSubagents(tabs, work.subagents, []);
}
