import { expect, test } from "bun:test";
import type { Tab, WorkspaceState } from "@dolphin/panes";
import type { PaneViewerData } from "renderer/routes/_authenticated/_dashboard/workspace/$workspaceId/types";
import {
	type WorkspaceAgentBinding,
	workspaceAgentPreset,
	workspaceSubagents,
} from "./workspaceAgentActivity";

type PaneSpec = { kind: string; terminalId: string; agent?: string };

const tab = (
	id: string,
	panes: PaneSpec[],
	{
		createdAt = 0,
		activeIndex,
	}: { createdAt?: number; activeIndex?: number } = {},
): Tab<PaneViewerData> => ({
	id,
	createdAt,
	activePaneId: activeIndex === undefined ? null : `${id}-${activeIndex}`,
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
					...(pane.agent ? { agent: { id: pane.agent } } : {}),
				} as PaneViewerData,
			},
		]),
	),
});

const layout = (
	tabs: Tab<PaneViewerData>[],
	activeTabId: string | null,
): WorkspaceState<PaneViewerData> => ({ version: 1, tabs, activeTabId });

const bindings = (
	entries: Array<
		[string, Partial<WorkspaceAgentBinding> & { agentId: string }]
	>,
) =>
	new Map<string, WorkspaceAgentBinding>(
		entries.map(([terminalId, fields]) => [
			terminalId,
			{ terminalId, ...fields },
		]),
	);

test("the active tab's focused chat names the agent", () => {
	const state = layout(
		[
			tab("a", [{ kind: "chat-v3", terminalId: "t1", agent: "codex" }], {
				createdAt: 5,
			}),
			tab(
				"b",
				[
					{ kind: "chat-v3", terminalId: "t2", agent: "gemini" },
					{ kind: "chat-v3", terminalId: "t3", agent: "claude" },
				],
				{ activeIndex: 1 },
			),
		],
		"b",
	);
	expect(workspaceAgentPreset(state, new Map())).toBe("claude");
});

test("without an agent in the active tab, the newest tab with one wins", () => {
	const state = layout(
		[
			tab("old", [{ kind: "chat-v3", terminalId: "t1", agent: "codex" }], {
				createdAt: 1,
			}),
			tab("new", [{ kind: "chat-v3", terminalId: "t2", agent: "gemini" }], {
				createdAt: 9,
			}),
			tab("files", [{ kind: "file", terminalId: "" }], { createdAt: 20 }),
		],
		"files",
	);
	expect(workspaceAgentPreset(state, new Map())).toBe("gemini");
});

test("a chat without its own agent, or a terminal, falls back to the live binding", () => {
	const chat = layout([tab("a", [{ kind: "chat-v3", terminalId: "t1" }])], "a");
	expect(
		workspaceAgentPreset(chat, bindings([["t1", { agentId: "claude" }]])),
	).toBe("claude");

	const ended = layout(
		[tab("a", [{ kind: "terminal", terminalId: "t1" }])],
		"a",
	);
	expect(
		workspaceAgentPreset(
			ended,
			bindings([["t1", { agentId: "codex", endedAt: 3 }]]),
		),
	).toBeNull();
	expect(
		workspaceAgentPreset(ended, bindings([["t1", { agentId: "codex" }]])),
	).toBe("codex");
});

test("no layout or no agent pane gives no agent", () => {
	expect(workspaceAgentPreset(undefined, new Map())).toBeNull();
	expect(
		workspaceAgentPreset(
			layout([tab("a", [{ kind: "browser", terminalId: "" }])], "a"),
			new Map(),
		),
	).toBeNull();
});

test("running subagents from every tab's chats, chats outside the layout left out", () => {
	const tabs = [
		tab("a", [{ kind: "chat-v3", terminalId: "chat-a" }]),
		tab("b", [{ kind: "chat-v3", terminalId: "chat-b" }]),
	];
	const task = (id: string, startedAtMs: number) => ({
		id,
		kind: "subagent" as const,
		name: id,
		startedAtMs,
		canStop: true,
	});
	const live = new Map([
		[
			"chat-a",
			{
				terminalId: "chat-a",
				chatSessionId: "s-a",
				backgroundTasks: [task("explore", 1)],
			},
		],
		[
			"chat-b",
			{
				terminalId: "chat-b",
				chatSessionId: "s-b",
				backgroundTasks: [task("review", 2)],
			},
		],
		[
			"chat-gone",
			{
				terminalId: "chat-gone",
				chatSessionId: "s-gone",
				backgroundTasks: [task("orphan", 3)],
			},
		],
	]);

	const result = workspaceSubagents(
		tabs,
		live as unknown as Parameters<typeof workspaceSubagents>[1],
	);
	expect(result.map((item) => [item.name, item.running])).toEqual([
		["explore", true],
		["review", true],
	]);
});
