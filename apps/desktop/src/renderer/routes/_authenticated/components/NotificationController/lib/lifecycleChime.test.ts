import { describe, expect, test } from "bun:test";
import type { AgentLifecyclePayload } from "@dolphin/workspace-client";
import {
	isChatTerminal,
	lifecycleChimes,
	lifecycleNotifies,
} from "./lifecycleChime";

function event(
	eventType: AgentLifecyclePayload["eventType"],
	sessionId?: string,
): AgentLifecyclePayload {
	return {
		eventType,
		terminalId: "t-1",
		agent: { agentId: "claude", ...(sessionId ? { sessionId } : {}) },
		occurredAt: 0,
	};
}

describe("lifecycleChimes", () => {
	test("chimes when a turn ends or the agent asks", () => {
		for (const isChat of [true, false]) {
			expect(lifecycleChimes(event("Stop", "s-1"), isChat)).toBe(true);
			expect(lifecycleChimes(event("PermissionRequest", "s-1"), isChat)).toBe(
				true,
			);
			expect(lifecycleChimes(event("Failed", "s-1"), isChat)).toBe(true);
		}
	});

	test("stays silent only for a chat whose agent never started", () => {
		expect(lifecycleChimes(event("Failed"), true)).toBe(false);
		expect(lifecycleChimes(event("Failed"), false)).toBe(true);
	});
});

describe("lifecycleNotifies", () => {
	test("announces finished turns unless the user asked for quiet", () => {
		expect(lifecycleNotifies("Stop", false)).toBe(true);
		expect(lifecycleNotifies("Stop", true)).toBe(false);
	});

	test("questions and errors always get through, the rest never", () => {
		for (const quiet of [true, false]) {
			expect(lifecycleNotifies("PermissionRequest", quiet)).toBe(true);
			expect(lifecycleNotifies("Failed", quiet)).toBe(true);
			expect(lifecycleNotifies("Start", quiet)).toBe(false);
			expect(lifecycleNotifies("Attached", quiet)).toBe(false);
			expect(lifecycleNotifies("Detached", quiet)).toBe(false);
		}
	});
});

describe("isChatTerminal", () => {
	test("finds the chat pane that owns the terminal", () => {
		const layout = {
			tabs: [
				{
					id: "tab-1",
					panes: {
						a: { id: "a", kind: "terminal", data: { terminalId: "t-term" } },
						b: { id: "b", kind: "chat-v3", data: { terminalId: "t-chat" } },
					},
				},
			],
		} as unknown as Parameters<typeof isChatTerminal>[1][number];
		expect(isChatTerminal("t-chat", [layout, null])).toBe(true);
		expect(isChatTerminal("t-term", [layout, null])).toBe(false);
	});
});
