import { describe, expect, it } from "bun:test";
import {
	type ClaudeRunResult,
	createMcpAuth,
	type RunClaude,
} from "./mcp-auth";

const LIST = [
	"claude.ai Supabase: https://mcp.supabase.com/mcp - ! Needs authentication",
	"memoria: https://memoria.example/mcp (HTTP) - ✔ Connected",
].join("\n");

const context = { command: "/bin/claude", cwd: "/repo", env: {} };

function result(partial: Partial<ClaudeRunResult>): ClaudeRunResult {
	return {
		code: 0,
		stdout: "",
		stderr: "",
		timedOut: false,
		aborted: false,
		...partial,
	};
}

describe("createMcpAuth", () => {
	it("caches the list for a minute and refreshes on request", async () => {
		let clock = 0;
		const calls: string[][] = [];
		const run: RunClaude = async ({ args, cwd }) => {
			calls.push([cwd, ...args]);
			return result({ stdout: LIST });
		};
		const auth = createMcpAuth({ run, now: () => clock });
		const servers = await auth.status("ws", context);
		expect(servers).toEqual([
			{ name: "claude.ai Supabase", target: "https://mcp.supabase.com/mcp" },
		]);
		clock = 30_000;
		await auth.status("ws", context);
		expect(calls).toEqual([["/repo", "mcp", "list"]]);
		await auth.status("ws", context, true);
		clock = 100_000;
		await auth.status("ws", context);
		expect(calls).toHaveLength(3);
	});

	it("logs in by name and drops the server from the cached list", async () => {
		const calls: string[][] = [];
		const run: RunClaude = async ({ args }) => {
			calls.push(args);
			return result({ stdout: args[1] === "list" ? LIST : "" });
		};
		const auth = createMcpAuth({ run });
		await auth.status("ws", context);
		expect(await auth.login("ws", "claude.ai Supabase", context)).toEqual({
			ok: true,
		});
		expect(calls[1]).toEqual(["mcp", "login", "claude.ai Supabase"]);
		expect(await auth.status("ws", context)).toEqual([]);
	});

	it("reports a failure, a timeout, and a cancel", async () => {
		const failing = createMcpAuth({
			run: async () =>
				result({
					code: 1,
					stderr: "\u001b[31mOAuth failed: denied\u001b[0m\n",
				}),
		});
		expect(await failing.login("ws", "x", context)).toEqual({
			ok: false,
			message: "OAuth failed: denied",
		});

		const slow = createMcpAuth({
			run: async () => result({ code: null, timedOut: true }),
		});
		expect(await slow.login("ws", "x", context)).toMatchObject({ ok: false });

		const waiting = createMcpAuth({
			run: ({ signal }) =>
				new Promise((resolve) =>
					signal?.addEventListener("abort", () =>
						resolve(result({ code: null, aborted: true })),
					),
				),
		});
		const pending = waiting.login("ws", "x", context);
		expect(waiting.cancelLogin("ws", "x")).toBe(true);
		expect(await pending).toMatchObject({ ok: false, cancelled: true });
		expect(waiting.cancelLogin("ws", "x")).toBe(false);
	});

	it("needs no process when Claude Code is missing", async () => {
		const auth = createMcpAuth({
			run: async () => {
				throw new Error("must not run");
			},
		});
		const missing = { ...context, command: null };
		expect(await auth.status("ws", missing)).toEqual([]);
		expect(await auth.login("ws", "x", missing)).toMatchObject({ ok: false });
	});
});
