import { spawn } from "node:child_process";
import { type McpAuthServer, parseMcpAuthList } from "./parse-mcp-list";

export type { McpAuthServer } from "./parse-mcp-list";

export interface ClaudeRunResult {
	code: number | null;
	stdout: string;
	stderr: string;
	timedOut: boolean;
	aborted: boolean;
}

export type RunClaude = (options: {
	command: string;
	args: string[];
	cwd: string;
	env: NodeJS.ProcessEnv;
	timeoutMs: number;
	signal?: AbortSignal;
}) => Promise<ClaudeRunResult>;

export type McpLoginResult =
	| { ok: true }
	| { ok: false; message: string; cancelled?: boolean };

const LIST_TIMEOUT_MS = 45_000;
const LOGIN_TIMEOUT_MS = 5 * 60_000;
const CACHE_TTL_MS = 60_000;
const MAX_OUTPUT = 256 * 1024;

export const runClaude: RunClaude = ({
	command,
	args,
	cwd,
	env,
	timeoutMs,
	signal,
}) =>
	new Promise((resolve) => {
		let stdout = "";
		let stderr = "";
		let timedOut = false;
		let aborted = false;
		let settled = false;
		const finish = (code: number | null) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			signal?.removeEventListener("abort", onAbort);
			resolve({ code, stdout, stderr, timedOut, aborted });
		};
		const child = spawn(command, args, {
			cwd,
			env,
			stdio: ["ignore", "pipe", "pipe"],
		});
		const onAbort = () => {
			aborted = true;
			child.kill("SIGTERM");
		};
		const timer = setTimeout(() => {
			timedOut = true;
			child.kill("SIGTERM");
		}, timeoutMs);
		signal?.addEventListener("abort", onAbort, { once: true });
		if (signal?.aborted) onAbort();
		child.stdout?.on("data", (chunk: Buffer) => {
			if (stdout.length < MAX_OUTPUT) stdout += chunk.toString("utf-8");
		});
		child.stderr?.on("data", (chunk: Buffer) => {
			if (stderr.length < MAX_OUTPUT) stderr += chunk.toString("utf-8");
		});
		child.on("error", (error) => {
			stderr += error.message;
			finish(null);
		});
		child.on("close", (code) => finish(code));
	});

interface McpAuthContext {
	command: string | null;
	cwd: string;
	env: NodeJS.ProcessEnv;
}

/** The last meaningful line the CLI wrote, without ANSI colors. */
function lastLine(text: string): string {
	return (
		text
			// biome-ignore lint/suspicious/noControlCharactersInRegex: strips ANSI escapes
			.replace(/\u001b\[[0-9;]*m/g, "")
			.split(/\r?\n/)
			.map((line) => line.trim())
			.filter(Boolean)
			.at(-1) ?? ""
	);
}

export function createMcpAuth({
	run = runClaude,
	now = Date.now,
	listTimeoutMs = LIST_TIMEOUT_MS,
	loginTimeoutMs = LOGIN_TIMEOUT_MS,
}: {
	run?: RunClaude;
	now?: () => number;
	listTimeoutMs?: number;
	loginTimeoutMs?: number;
} = {}) {
	const cache = new Map<string, { at: number; servers: McpAuthServer[] }>();
	const inflight = new Map<string, Promise<McpAuthServer[]>>();
	const logins = new Map<
		string,
		{ controller: AbortController; done: Promise<McpLoginResult> }
	>();

	async function list(
		key: string,
		context: McpAuthContext,
	): Promise<McpAuthServer[]> {
		if (!context.command) return [];
		const result = await run({
			command: context.command,
			args: ["mcp", "list"],
			cwd: context.cwd,
			env: context.env,
			timeoutMs: listTimeoutMs,
		});
		const servers = parseMcpAuthList(result.stdout);
		if (result.code === 0 || servers.length > 0) {
			cache.set(key, { at: now(), servers });
		}
		return servers;
	}

	function status(
		key: string,
		context: McpAuthContext,
		refresh = false,
	): Promise<McpAuthServer[]> {
		const hit = cache.get(key);
		if (!refresh && hit && now() - hit.at < CACHE_TTL_MS) {
			return Promise.resolve(hit.servers);
		}
		const running = inflight.get(key);
		if (running) return running;
		const next = list(key, context).finally(() => inflight.delete(key));
		inflight.set(key, next);
		return next;
	}

	function login(
		key: string,
		name: string,
		context: McpAuthContext,
	): Promise<McpLoginResult> {
		const loginKey = `${key}\0${name}`;
		const running = logins.get(loginKey);
		if (running) return running.done;
		const { command } = context;
		if (!command) {
			return Promise.resolve({
				ok: false,
				message: "Claude Code was not found on this machine.",
			});
		}
		const controller = new AbortController();
		const done = run({
			command,
			args: ["mcp", "login", name],
			cwd: context.cwd,
			env: context.env,
			timeoutMs: loginTimeoutMs,
			signal: controller.signal,
		})
			.then((result): McpLoginResult => {
				if (result.aborted) {
					return { ok: false, cancelled: true, message: "Sign-in cancelled." };
				}
				if (result.timedOut) {
					return { ok: false, message: "Sign-in timed out." };
				}
				if (result.code !== 0) {
					return {
						ok: false,
						message:
							lastLine(result.stderr) ||
							lastLine(result.stdout) ||
							`claude mcp login exited with code ${result.code}.`,
					};
				}
				const hit = cache.get(key);
				if (hit) {
					cache.set(key, {
						at: hit.at,
						servers: hit.servers.filter((server) => server.name !== name),
					});
				}
				return { ok: true };
			})
			.finally(() => logins.delete(loginKey));
		logins.set(loginKey, { controller, done });
		return done;
	}

	function cancelLogin(key: string, name: string): boolean {
		const running = logins.get(`${key}\0${name}`);
		running?.controller.abort();
		return running !== undefined;
	}

	return { status, login, cancelLogin };
}

export const mcpAuth = createMcpAuth();
