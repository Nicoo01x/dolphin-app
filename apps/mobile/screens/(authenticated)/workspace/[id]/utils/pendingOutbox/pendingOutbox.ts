import type { OutboxEntry } from "@dolphin/chat/core";
import type { UserContent } from "@dolphin/chat/protocol";

export function pendingOutbox(
	pending: readonly UserContent[][],
	clientIds: readonly string[] = [],
): OutboxEntry[] {
	return pending.map((content, index) => ({
		commandId: `pending-prompt-${index}`,
		clientId: clientIds[index] ?? `pending-prompt-${index}`,
		content,
		state: "queued",
		attempts: 0,
		lastError: null,
	}));
}
