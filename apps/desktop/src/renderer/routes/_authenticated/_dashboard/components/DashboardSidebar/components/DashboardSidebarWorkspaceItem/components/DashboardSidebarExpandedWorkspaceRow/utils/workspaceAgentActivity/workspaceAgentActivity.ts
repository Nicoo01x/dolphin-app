import type { Pane, Tab, WorkspaceState } from "@dolphin/panes";
import type {
	ChatPaneData,
	PaneViewerData,
	TerminalPaneData,
} from "renderer/routes/_authenticated/_dashboard/workspace/$workspaceId/types";
import type { AgentBinding } from "renderer/routes/_authenticated/_dashboard/workspace/$workspaceId/utils/collectAgentWork";
import {
	collectLiveTabSubagents,
	type TabSubagent,
} from "renderer/routes/_authenticated/_dashboard/workspace/$workspaceId/utils/collectTabSubagents";

export type WorkspaceAgentBinding = AgentBinding & { agentId: string };

function paneAgent(
	pane: Pane<PaneViewerData>,
	bindings: ReadonlyMap<string, WorkspaceAgentBinding>,
): string | null {
	if (pane.kind !== "chat-v3" && pane.kind !== "terminal") return null;
	const data = pane.data as Partial<ChatPaneData & TerminalPaneData>;
	if (pane.kind === "chat-v3" && data.agent?.id) return data.agent.id;
	const binding = data.terminalId ? bindings.get(data.terminalId) : undefined;
	return binding && !binding.endedAt ? binding.agentId : null;
}

function tabAgent(
	tab: Tab<PaneViewerData>,
	bindings: ReadonlyMap<string, WorkspaceAgentBinding>,
): string | null {
	const focused = tab.activePaneId ? tab.panes[tab.activePaneId] : undefined;
	const panes = Object.values(tab.panes);
	const ordered = [
		...(focused ? [focused] : []),
		...panes.filter((pane) => pane.kind === "chat-v3"),
		...panes.filter((pane) => pane.kind === "terminal"),
	];
	for (const pane of ordered) {
		const agent = paneAgent(pane, bindings);
		if (agent) return agent;
	}
	return null;
}

/** The agent working in a workspace: the active tab's first, else the newest tab's that has one. */
export function workspaceAgentPreset(
	layout: WorkspaceState<PaneViewerData> | null | undefined,
	bindings: ReadonlyMap<string, WorkspaceAgentBinding>,
): string | null {
	const tabs = layout?.tabs ?? [];
	const active = tabs.find((tab) => tab.id === layout?.activeTabId);
	const rest = tabs
		.filter((tab) => tab !== active)
		.sort((a, b) => b.createdAt - a.createdAt);
	for (const tab of active ? [active, ...rest] : rest) {
		const agent = tabAgent(tab, bindings);
		if (agent) return agent;
	}
	return null;
}

/** The running chat subagents in a workspace's tabs. */
export function workspaceSubagents(
	tabs: readonly Tab<PaneViewerData>[],
	bindings: ReadonlyMap<string, AgentBinding>,
): TabSubagent[] {
	const seen = new Set<string>();
	return [...collectLiveTabSubagents(tabs, bindings).values()]
		.flat()
		.filter((subagent) => {
			if (seen.has(subagent.key)) return false;
			seen.add(subagent.key);
			return true;
		});
}
