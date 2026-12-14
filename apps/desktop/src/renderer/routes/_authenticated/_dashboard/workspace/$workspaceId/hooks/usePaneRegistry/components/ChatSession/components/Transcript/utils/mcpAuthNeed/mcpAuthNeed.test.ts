import { describe, expect, it } from "bun:test";
import type { TurnGroup } from "@dolphin/chat/core";
import type { ToolCall } from "@dolphin/chat/protocol";
import {
	firstMcpAuthNeeds,
	matchMcpServer,
	mcpAuthNeed,
	mcpServerLabel,
} from "./mcpAuthNeed";

function tool(id: string, toolName: string, extra: Partial<ToolCall> = {}) {
	return {
		id,
		kind: "tool_call",
		startedAtMs: 0,
		title: toolName,
		toolKind: "other",
		toolName,
		status: "completed",
		content: [],
		...extra,
	} as ToolCall;
}

describe("mcpAuthNeed", () => {
	it("finds the authenticate pseudo-tools and failed calls asking for a sign-in", () => {
		expect(
			mcpAuthNeed(tool("a", "mcp__claude_ai_Supabase__authenticate")),
		).toEqual({ server: "claude_ai_Supabase" });
		expect(
			mcpAuthNeed(
				tool("b", "mcp__plugin_hostinger_hostinger__complete_authentication"),
			),
		).toEqual({ server: "plugin_hostinger_hostinger" });
		expect(
			mcpAuthNeed(
				tool("c", "mcp__memoria__memory_search", {
					status: "failed",
					content: [{ type: "text", text: "Server needs authentication" }],
				}),
			),
		).toEqual({ server: "memoria" });
		expect(
			mcpAuthNeed(
				tool("d", "mcp__memoria__memory_search", {
					status: "failed",
					content: [{ type: "text", text: "Timed out" }],
				}),
			),
		).toBeNull();
		expect(
			mcpAuthNeed(
				tool("e", "mcp__claude_ai_Supabase__authenticate", {
					status: "running",
				}),
			),
		).toBeNull();
		expect(mcpAuthNeed(tool("f", "Bash"))).toBeNull();
	});

	it("keeps the first need per server in each turn", () => {
		const auth = (id: string) =>
			tool(id, "mcp__claude_ai_Supabase__authenticate");
		const groups = [
			{
				turn: null,
				turnId: "t1",
				entries: [
					{ kind: "tool_run", items: [auth("1"), auth("2")] },
					{ kind: "item", item: auth("3") },
				],
			},
			{
				turn: null,
				turnId: "t2",
				entries: [{ kind: "item", item: auth("4") }],
			},
		] as TurnGroup[];
		expect([...firstMcpAuthNeeds(groups)]).toEqual(["1", "4"]);
	});
});

describe("matchMcpServer", () => {
	it("maps tool-name slugs back to `claude mcp list` names", () => {
		const names = [
			"claude.ai Supabase",
			"plugin:hostinger:hostinger",
			"memoria",
		];
		expect(matchMcpServer("claude_ai_Supabase", names)).toBe(
			"claude.ai Supabase",
		);
		expect(matchMcpServer("plugin_hostinger_hostinger", names)).toBe(
			"plugin:hostinger:hostinger",
		);
		expect(matchMcpServer("unknown", names)).toBeUndefined();
	});

	it("labels servers without their prefixes", () => {
		expect(mcpServerLabel("claude.ai Supabase")).toBe("Supabase");
		expect(mcpServerLabel("claude_ai_Google_Drive")).toBe("Google Drive");
		expect(mcpServerLabel("plugin:hostinger:hostinger")).toBe("hostinger");
		expect(mcpServerLabel("plugin_hostinger_hostinger")).toBe("hostinger");
		expect(mcpServerLabel("memoria")).toBe("memoria");
	});
});
