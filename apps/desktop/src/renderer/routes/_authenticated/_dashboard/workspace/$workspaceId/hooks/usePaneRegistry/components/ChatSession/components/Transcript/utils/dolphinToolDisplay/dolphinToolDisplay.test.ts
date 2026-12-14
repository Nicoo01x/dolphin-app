import { expect, test } from "bun:test";
import type { ToolCall } from "@dolphin/chat/protocol";
import {
	DOLPHIN_TOOL_LABELS,
	dolphinToolChips,
	dolphinToolLabel,
} from "./dolphinToolDisplay";

function call(server: string, tool: string, patch: Partial<ToolCall> = {}) {
	return {
		id: "call",
		kind: "tool_call",
		startedAtMs: 0,
		title: `mcp__${server}__${tool}`,
		toolKind: "other",
		toolName: `mcp__${server}__${tool}`,
		status: "completed",
		content: [],
		mcpServer: { name: server, tool },
		...patch,
	} satisfies ToolCall;
}

const OPERATIONS_DIR = `${import.meta.dir.slice(
	0,
	import.meta.dir.lastIndexOf("/apps/desktop/"),
)}/packages/tools/src/operations`;

async function registeredToolNames(): Promise<string[]> {
	const names: string[] = [];
	const files = new Bun.Glob("**/*.ts").scan(OPERATIONS_DIR);
	for await (const file of files) {
		if (file.endsWith(".test.ts")) continue;
		const source = await Bun.file(`${OPERATIONS_DIR}/${file}`).text();
		for (const match of source.matchAll(
			/defineOperation\(\{\s*name: "([a-z_]+)"/g,
		)) {
			names.push(match[1] as string);
		}
	}
	return names;
}

test("every registered Dolphin tool has a label", async () => {
	const names = await registeredToolNames();
	expect(names.length).toBeGreaterThanOrEqual(90);
	const missing = names.filter(
		(name) => !Object.hasOwn(DOLPHIN_TOOL_LABELS, name),
	);
	expect(missing).toEqual([]);
});

test("a Dolphin tool reads as its action under either server key", () => {
	expect(dolphinToolLabel(call("dolphin", "tasks_list"))?.message).toBe(
		"Listed tasks",
	);
	expect(
		dolphinToolLabel(call("dolphin", "tasks_list", { status: "running" }))
			?.message,
	).toBe("Listing tasks");
});

test("another server or an unknown tool keeps no label", () => {
	expect(dolphinToolLabel(call("github", "tasks_list"))).toBeNull();
	expect(dolphinToolLabel(call("dolphin", "toString"))).toBeNull();
});

test("a created task, workspace or page shows a chip from its result", () => {
	expect(
		dolphinToolChips(
			call("dolphin", "tasks_create", {
				rawOutput: { structuredContent: { task: { title: "Fix login" } } },
			}),
		),
	).toEqual([{ kind: "task", label: "Fix login" }]);
	expect(
		dolphinToolChips(
			call("dolphin", "workspaces_create", {
				content: [
					{
						type: "text",
						text: JSON.stringify({ workspace: { name: "login-fix" } }),
					},
				],
			}),
		),
	).toEqual([{ kind: "workspace", label: "login-fix" }]);
	expect(
		dolphinToolChips(
			call("dolphin", "pages_publish", {
				rawOutput: { structuredContent: { title: "Report" } },
			}),
		),
	).toEqual([{ kind: "page", label: "Report" }]);
});

test("a failed call or an unexpected result shows no chip", () => {
	const created = {
		rawOutput: { structuredContent: { task: { title: "A" } } },
	};
	expect(
		dolphinToolChips(
			call("dolphin", "tasks_create", { ...created, status: "failed" }),
		),
	).toEqual([]);
	expect(
		dolphinToolChips(
			call("dolphin", "tasks_create", {
				content: [{ type: "text", text: "not json" }],
			}),
		),
	).toEqual([]);
});
