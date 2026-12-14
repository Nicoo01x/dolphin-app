import { presetForAnyHarness } from "@dolphin/chat/core";
import { type ChatDb, chatJournal } from "@dolphin/chat-runtime";
import { min } from "drizzle-orm";

export interface WorkspaceAgent {
	workspaceId: string;
	presetId: string;
}

interface ChatRow {
	scopeId: string;
	harness: string;
	startedAt: number;
}

interface StoredChat {
	sessionId: string;
	scopeId: string;
	harness: string;
	updatedAt: number;
}

/** A session row has no creation time, and `updatedAt` moves on every turn: the first journal event is when it started. */
export function chatsWithStart(
	db: ChatDb,
	sessions: readonly StoredChat[],
): ChatRow[] {
	const firstEvent = new Map(
		db
			.select({ sessionId: chatJournal.sessionId, ts: min(chatJournal.ts) })
			.from(chatJournal)
			.groupBy(chatJournal.sessionId)
			.all()
			.map((row) => [row.sessionId, row.ts]),
	);
	return sessions.map((session) => ({
		scopeId: session.scopeId,
		harness: session.harness,
		startedAt: firstEvent.get(session.sessionId) ?? session.updatedAt,
	}));
}

interface TerminalAgentRow {
	workspaceId: string;
	agentId: string;
	startedAt: number;
}

function earliestBy<T>(
	rows: readonly T[],
	key: (row: T) => string,
	at: (row: T) => number,
): Map<string, T> {
	const earliest = new Map<string, T>();
	for (const row of rows) {
		const current = earliest.get(key(row));
		if (!current || at(row) < at(current)) earliest.set(key(row), row);
	}
	return earliest;
}

/**
 * The agent that made each workspace: the one of its first chat, else the one
 * of the first agent that ran in one of its terminals.
 */
export function workspaceAgents(
	chats: readonly ChatRow[],
	terminalAgents: readonly TerminalAgentRow[],
): WorkspaceAgent[] {
	const agents = new Map<string, string>();
	const firstChats = earliestBy(
		chats.filter((chat) => presetForAnyHarness(chat.harness)),
		(chat) => chat.scopeId,
		(chat) => chat.startedAt,
	);
	for (const [workspaceId, chat] of firstChats) {
		const presetId = presetForAnyHarness(chat.harness);
		if (presetId) agents.set(workspaceId, presetId);
	}
	const firstTerminals = earliestBy(
		terminalAgents,
		(row) => row.workspaceId,
		(row) => row.startedAt,
	);
	for (const [workspaceId, row] of firstTerminals) {
		if (!agents.has(workspaceId)) agents.set(workspaceId, row.agentId);
	}
	return [...agents].map(([workspaceId, presetId]) => ({
		workspaceId,
		presetId,
	}));
}
