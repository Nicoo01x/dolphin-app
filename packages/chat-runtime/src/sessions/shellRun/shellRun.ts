import { spawn } from "node:child_process";
import { type UserContent, wrapHiddenText } from "@dolphin/chat/protocol";

/** Long enough for a CLI that opens the browser and waits for a sign-in callback. */
export const SHELL_TIMEOUT_MS = 5 * 60_000;
export const SHELL_OUTPUT_LIMIT = 30_000;
const KILL_GRACE_MS = 5_000;

export type ShellStream = "stdout" | "stderr";

export type ShellRunInput = {
	command: string;
	cwd: string;
	timeoutMs: number;
	signal: AbortSignal;
	onOutput(stream: ShellStream, text: string): void;
};

export type ShellExit = {
	exitCode: number | null;
	timedOut: boolean;
	error?: string;
};

export type RunShell = (input: ShellRunInput) => Promise<ShellExit>;

export type ShellOptions = {
	run?: RunShell;
	timeoutMs?: number;
	outputLimit?: number;
	/** How often a running command's output is written to the transcript. */
	flushMs?: number;
};

/** What the agent is told about one command, with the next prompt it gets. */
export type ShellResult = {
	command: string;
	stdout: string;
	stderr: string;
	exitCode: number | null;
	timedOut: boolean;
};

export const spawnShell: RunShell = (input) =>
	new Promise((resolve) => {
		const detached = process.platform !== "win32";
		const child = spawn("bash", ["-c", input.command], {
			cwd: input.cwd,
			env: process.env,
			detached,
			stdio: ["ignore", "pipe", "pipe"],
		});
		let timedOut = false;
		let settled = false;
		let forceTimer: ReturnType<typeof setTimeout> | null = null;
		const signal = (name: NodeJS.Signals) => {
			try {
				if (detached && child.pid) process.kill(-child.pid, name);
				else child.kill(name);
			} catch {
				child.kill(name);
			}
		};
		const stop = () => {
			signal("SIGTERM");
			forceTimer ??= setTimeout(() => signal("SIGKILL"), KILL_GRACE_MS);
			forceTimer.unref?.();
		};
		const timer = setTimeout(() => {
			timedOut = true;
			stop();
		}, input.timeoutMs);
		timer.unref?.();
		input.signal.addEventListener("abort", stop, { once: true });
		const settle = (exit: ShellExit) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			if (forceTimer) clearTimeout(forceTimer);
			input.signal.removeEventListener("abort", stop);
			resolve(exit);
		};
		child.stdout.setEncoding("utf8");
		child.stderr.setEncoding("utf8");
		child.stdout.on("data", (text: string) => input.onOutput("stdout", text));
		child.stderr.on("data", (text: string) => input.onOutput("stderr", text));
		child.on("error", (error) =>
			settle({ exitCode: null, timedOut, error: error.message }),
		);
		child.on("close", (code) => settle({ exitCode: code, timedOut }));
	});

/** Keeps the last `limit` characters of a stream and whether any were dropped. */
export class TailBuffer {
	private text = "";
	private dropped = false;

	constructor(private readonly limit: number) {}

	append(chunk: string): void {
		const next = this.text + chunk;
		if (next.length <= this.limit) {
			this.text = next;
			return;
		}
		this.text = next.slice(next.length - this.limit);
		this.dropped = true;
	}

	get value(): string {
		return this.text;
	}

	get truncated(): boolean {
		return this.dropped;
	}
}

function exitNote(result: ShellResult): string {
	if (result.timedOut) return "\nThe command timed out and was stopped.";
	if (result.exitCode === null || result.exitCode === 0) return "";
	return `\nExit code ${result.exitCode}`;
}

/** Shaped like Claude Code's own `!` commands, so the agent reads them the same way. */
export function shellContextText(results: readonly ShellResult[]): string {
	return [
		"The user ran these shell commands in the chat, outside your turn:",
		...results.map(
			(result) =>
				`<bash-input>${result.command}</bash-input>\n<bash-stdout>${result.stdout}</bash-stdout><bash-stderr>${result.stderr}${exitNote(result)}</bash-stderr>`,
		),
	].join("\n");
}

export function withShellResults(
	content: UserContent[],
	results: readonly ShellResult[],
): UserContent[] {
	if (results.length === 0) return content;
	return [
		{ type: "text", text: wrapHiddenText(shellContextText(results)) },
		...content,
	];
}
