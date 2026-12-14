import { describe, expect, test } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chatJournal } from "@dolphin/chat-runtime";
import { createBunChatDb } from "@dolphin/chat-runtime/testing";
import { chatsWithStart, workspaceAgents } from "./workspaceAgents";

describe("workspaceAgents", () => {
	test("takes the agent of the first chat in each workspace", () => {
		expect(
			workspaceAgents(
				[
					{ scopeId: "w1", harness: "codex-acp", startedAt: 30 },
					{ scopeId: "w1", harness: "claude-acp", startedAt: 10 },
					{ scopeId: "w2", harness: "codex-acp", startedAt: 20 },
				],
				[],
			),
		).toEqual([
			{ workspaceId: "w1", presetId: "claude" },
			{ workspaceId: "w2", presetId: "codex" },
		]);
	});

	test("falls back to the first terminal agent when there is no chat", () => {
		expect(
			workspaceAgents(
				[{ scopeId: "w1", harness: "claude-acp", startedAt: 10 }],
				[
					{ workspaceId: "w1", agentId: "codex", startedAt: 1 },
					{ workspaceId: "w2", agentId: "amp", startedAt: 9 },
					{ workspaceId: "w2", agentId: "codex", startedAt: 5 },
				],
			),
		).toEqual([
			{ workspaceId: "w1", presetId: "claude" },
			{ workspaceId: "w2", presetId: "codex" },
		]);
	});

	test("skips chats on a harness no agent stands for", () => {
		expect(
			workspaceAgents(
				[{ scopeId: "w1", harness: "unknown-harness", startedAt: 1 }],
				[],
			),
		).toEqual([]);
	});
});

describe("chatsWithStart", () => {
	test("dates a chat by its first journal event, not by its last update", () => {
		const db = createBunChatDb({
			dataDir: mkdtempSync(join(tmpdir(), "workspace-agents-")),
		});
		db.insert(chatJournal)
			.values([
				{ sessionId: "s1", epoch: "e", seq: 1, ts: 10, eventJson: "{}" },
				{ sessionId: "s1", epoch: "e", seq: 2, ts: 30, eventJson: "{}" },
			])
			.run();
		expect(
			chatsWithStart(db, [
				{
					sessionId: "s1",
					scopeId: "w1",
					harness: "claude-acp",
					updatedAt: 30,
				},
				{ sessionId: "s2", scopeId: "w1", harness: "codex-acp", updatedAt: 20 },
			]),
		).toEqual([
			{ scopeId: "w1", harness: "claude-acp", startedAt: 10 },
			{ scopeId: "w1", harness: "codex-acp", startedAt: 20 },
		]);
	});
});
