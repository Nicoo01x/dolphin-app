import type { TurnGroup } from "@dolphin/chat/core";
import type { Item, ToolCall } from "@dolphin/chat/protocol";

const CLAUDE_MCP_TOOL = /^mcp__(.+?)__(.+)$/;
const AUTH_TOOLS: ReadonlySet<string> = new Set([
	"authenticate",
	"complete_authentication",
]);
const NEEDS_AUTH =
	/needs? auth|requires? auth|authentication required|not authenticated|unauthori[sz]ed|\b401\b/i;

function mcpTool(item: ToolCall): { server: string; tool: string } | null {
	if (item.mcpServer) {
		return { server: item.mcpServer.name, tool: item.mcpServer.tool };
	}
	const match = CLAUDE_MCP_TOOL.exec(item.toolName ?? "");
	return match?.[1] && match[2] ? { server: match[1], tool: match[2] } : null;
}

function outputText(item: ToolCall): string {
	return item.content
		.map((content) => (content.type === "text" ? content.text : ""))
		.join("\n");
}

/**
 * The MCP server a Claude tool call could not reach without a sign-in: a call
 * to its `authenticate` pseudo-tool, or a call that failed asking for one.
 * `server` is the slug from the tool name, such as `claude_ai_Supabase`.
 */
export function mcpAuthNeed(item: ToolCall): { server: string } | null {
	if (item.status === "running") return null;
	const tool = mcpTool(item);
	if (!tool) return null;
	if (AUTH_TOOLS.has(tool.tool)) return { server: tool.server };
	if (item.status === "failed" && NEEDS_AUTH.test(outputText(item))) {
		return { server: tool.server };
	}
	return null;
}

function toolCalls(entry: TurnGroup["entries"][number]): readonly Item[] {
	if (entry.kind === "tool_run") return entry.items;
	if (entry.kind === "item" && entry.item.kind === "tool_call") {
		return [entry.item];
	}
	return [];
}

/** The first call per server and turn that needs a sign-in; later ones repeat it. */
export function firstMcpAuthNeeds(
	groups: readonly TurnGroup[],
): ReadonlySet<string> {
	const first = new Set<string>();
	for (const group of groups) {
		const servers = new Set<string>();
		for (const entry of group.entries) {
			for (const item of toolCalls(entry)) {
				const need = mcpAuthNeed(item as ToolCall);
				if (!need || servers.has(need.server)) continue;
				servers.add(need.server);
				first.add(item.id);
			}
		}
	}
	return first;
}

/** Tool names and `claude mcp list` spell a server differently; this is what both share. */
export function normalizeMcpName(name: string): string {
	return name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
}

export function matchMcpServer(
	slug: string,
	names: readonly string[],
): string | undefined {
	const wanted = normalizeMcpName(slug);
	return names.find((name) => normalizeMcpName(name) === wanted);
}

/** `claude.ai Supabase` and `claude_ai_Supabase` read as Supabase, plugin servers by their last part. */
export function mcpServerLabel(name: string): string {
	const connector = /^claude[._]ai[\s_]+(.+)$/.exec(name);
	if (connector?.[1]) return connector[1].replace(/_/g, " ");
	if (name.startsWith("plugin:")) return name.split(":").at(-1) || name;
	if (name.startsWith("plugin_")) return name.split("_").at(-1) || name;
	return name;
}
