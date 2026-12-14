import { expect, test } from "bun:test";
import type { Tab } from "@dolphin/panes";
import type { PaneViewerData } from "../../types";
import type { AgentWork } from "../collectAgentWork";
import { collectTabSubagents } from "./collectTabSubagents";

const tab = (
	id: string,
	panes: { kind: string; terminalId: string }[],
): Tab<PaneViewerData> => ({
	id,
	createdAt: 0,
	activePaneId: null,
	layout: { type: "pane", paneId: `${id}-0` },
	panes: Object.fromEntries(
		panes.map((pane, index) => [
			`${id}-${index}`,
			{
				id: `${id}-${index}`,
				kind: pane.kind,
				data: {
					terminalId: pane.terminalId,
					sessionId: null,
				} as PaneViewerData,
			},
		]),
	),
});

const work = (
	terminalId: string,
	taskId: string,
	fields: Partial<AgentWork> = {},
): AgentWork => ({
	key: `${terminalId}:${taskId}`,
	kind: "subagent",
	name: taskId,
	startedAtMs: 0,
	terminalId,
	taskId,
	sessionId: `session-${terminalId}`,
	canStop: true,
	canBackground: false,
	nested: 0,
	...fields,
});

test("each tab lists the subagents of its own chats, running before finished", () => {
	const tabs = [
		tab("tab-a", [{ kind: "chat-v3", terminalId: "chat-a" }]),
		tab("tab-b", [
			{ kind: "chat-v3", terminalId: "chat-b" },
			{ kind: "terminal", terminalId: "term-b" },
		]),
		tab("tab-c", [{ kind: "terminal", terminalId: "term-c" }]),
	];
	const running = [
		work("chat-a", "explore", { nested: 2 }),
		work("chat-b", "review"),
		work("chat-b", "dev", { kind: "shell" }),
		work("term-c", "agent-1", { sessionId: undefined }),
	];
	const finished = [
		{
			key: "chat-a:done",
			name: "done",
			terminalId: "chat-a",
			taskId: "done",
			sessionId: "session-chat-a",
		},
		{
			key: "chat-b:review",
			name: "review",
			terminalId: "chat-b",
			taskId: "review",
			sessionId: "session-chat-b",
		},
	];

	const byTab = collectTabSubagents(tabs, running, finished);

	expect(
		byTab
			.get("tab-a")
			?.map(({ taskId, running, nested }) => [taskId, running, nested]),
	).toEqual([
		["explore", true, 2],
		["done", false, 0],
	]);
	expect(
		byTab.get("tab-b")?.map(({ taskId, running }) => [taskId, running]),
	).toEqual([["review", true]]);
	expect(byTab.has("tab-c")).toBe(false);
});
