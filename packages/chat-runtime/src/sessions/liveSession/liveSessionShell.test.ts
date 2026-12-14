import { describe, expect, test } from "bun:test";
import { randomUUID } from "node:crypto";
import { emptySnapshot, reduceMany } from "@dolphin/chat/core";
import type { ToolCall, UserMessage } from "@dolphin/chat/protocol";
import { wrapHiddenText } from "@dolphin/chat/protocol";
import type { FakeHarnessScript } from "../../harness/fake";
import type { ChatRuntime } from "../../index";
import { agentMessage, turn } from "../../testing/fixtures";
import { createTestRuntime } from "../../testing/testRuntime";
import {
	FAKE_HARNESS,
	fakeHarnessRegistry,
	journalEnvelopes,
	waitFor,
} from "../../testing/testUtils";
import type { RunShell, ShellOptions } from "../shellRun";
import { shellContextText } from "../shellRun";

function replyTurn(id: string): FakeHarnessScript["turns"][number] {
	return [
		{ kind: "turn", turn: turn(id) },
		{ kind: "item", item: agentMessage(`${id}-a`, "ok"), turnId: id },
		{ kind: "turn", turn: turn(id, { status: "completed", completedAtMs: 2 }) },
		{ kind: "session", session: { status: "idle" } },
	];
}

function start(shell: ShellOptions) {
	const { harnesses, adapters } = fakeHarnessRegistry({
		start: [{ kind: "session", session: { status: "idle" } }],
		turns: [replyTurn("t1"), replyTurn("t2")],
	});
	const runtime = createTestRuntime({ harnesses, shell });
	const { sessionId } = runtime.commands.createSession({
		commandId: randomUUID(),
		scopeId: "workspace-1",
		harness: FAKE_HARNESS,
		cwd: "/tmp/workspace",
	});
	return { runtime, sessionId, adapters };
}

function runShell(runtime: ChatRuntime, sessionId: string, command: string) {
	return runtime.commands.runShell({
		commandId: randomUUID(),
		sessionId,
		clientId: `client-${command}`,
		command,
		cwd: "/tmp/workspace",
	});
}

function prompt(runtime: ChatRuntime, sessionId: string, text: string) {
	return runtime.commands.prompt({
		commandId: randomUUID(),
		sessionId,
		clientId: `client-${text}`,
		content: [{ type: "text", text }],
	});
}

function toolCall(runtime: ChatRuntime, sessionId: string, itemId: string) {
	const snapshot = reduceMany(
		emptySnapshot(),
		journalEnvelopes(runtime, sessionId),
	);
	return snapshot.items.get(itemId)?.item as ToolCall | undefined;
}

describe("LiveSession shell commands", () => {
	test("runs without a model turn and tells the agent with the next prompt only", async () => {
		const calls: { command: string; cwd: string }[] = [];
		const run: RunShell = async (input) => {
			calls.push({ command: input.command, cwd: input.cwd });
			input.onOutput("stdout", "logged in\n");
			input.onOutput("stderr", "warn\n");
			return { exitCode: 0, timedOut: false };
		};
		const { runtime, sessionId, adapters } = start({ run, flushMs: 0 });
		await waitFor(() => runtime.sessions.get(sessionId)?.status === "idle");

		const { itemId } = runShell(runtime, sessionId, "claude mcp login x");
		await waitFor(
			() => toolCall(runtime, sessionId, itemId)?.status === "completed",
		);

		expect(calls).toEqual([
			{ command: "claude mcp login x", cwd: "/tmp/workspace" },
		]);
		expect(adapters[0]?.prompted).toEqual([]);
		const snapshot = reduceMany(
			emptySnapshot(),
			journalEnvelopes(runtime, sessionId),
		);
		const stored = snapshot.items.get(itemId);
		expect(snapshot.turns.get(stored?.turnId ?? "")?.status).toBe("completed");
		const line = [...snapshot.items.values()].find(
			(entry) => entry.item.kind === "user_message",
		)?.item as UserMessage | undefined;
		expect(line).toMatchObject({
			shell: true,
			content: [{ type: "text", text: "!claude mcp login x" }],
		});
		expect(toolCall(runtime, sessionId, itemId)?.content).toEqual([
			{
				type: "terminal",
				command: "claude mcp login x",
				output: "logged in\nwarn\n",
				exitCode: 0,
			},
		]);
		expect(snapshot.session?.status).toBe("idle");

		prompt(runtime, sessionId, "now list the tools");
		await waitFor(() => adapters[0]?.prompted.length === 1);
		const context = shellContextText([
			{
				command: "claude mcp login x",
				stdout: "logged in\n",
				stderr: "warn\n",
				exitCode: 0,
				timedOut: false,
			},
		]);
		expect(adapters[0]?.prompted[0]).toEqual([
			{ type: "text", text: wrapHiddenText(context) },
			{ type: "text", text: "now list the tools" },
		]);
		expect(context).toContain("<bash-input>claude mcp login x</bash-input>");

		await waitFor(() => runtime.sessions.get(sessionId)?.status === "idle");
		prompt(runtime, sessionId, "again");
		await waitFor(() => adapters[0]?.prompted.length === 2);
		expect(adapters[0]?.prompted[1]).toEqual([{ type: "text", text: "again" }]);
		await runtime.dispose();
	});

	test("keeps the tail of long output and marks a failed command", async () => {
		const run: RunShell = async (input) => {
			input.onOutput("stdout", "0123456789");
			return { exitCode: 2, timedOut: false };
		};
		const { runtime, sessionId } = start({ run, outputLimit: 4, flushMs: 0 });
		await waitFor(() => runtime.sessions.get(sessionId)?.status === "idle");

		const { itemId } = runShell(runtime, sessionId, "make");
		await waitFor(
			() => toolCall(runtime, sessionId, itemId)?.status === "failed",
		);
		expect(toolCall(runtime, sessionId, itemId)?.content).toEqual([
			{
				type: "terminal",
				command: "make",
				output: "6789",
				exitCode: 2,
				truncated: true,
			},
		]);
		await runtime.dispose();
	});

	test("stops a running command when the chat closes", async () => {
		let aborted = false;
		const run: RunShell = (input) =>
			new Promise((resolve) => {
				input.signal.addEventListener("abort", () => {
					aborted = true;
					resolve({ exitCode: null, timedOut: false });
				});
			});
		const { runtime, sessionId } = start({ run, flushMs: 0 });
		await waitFor(() => runtime.sessions.get(sessionId)?.status === "idle");

		const { itemId } = runShell(runtime, sessionId, "sleep 600");
		expect(toolCall(runtime, sessionId, itemId)?.status).toBe("running");
		await runtime.commands.closeSession({ sessionId });

		expect(aborted).toBe(true);
		await runtime.dispose();
	});
});
