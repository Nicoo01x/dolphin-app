const SESSION_NOT_RUNNING = /^chat session (.+) is not running$/;
const PROMPT_NOT_QUEUED = /prompt .+ is not queued$/;

export function sessionNotRunningMessage(sessionId: string): string {
	return `chat session ${sessionId} is not running`;
}

/** The chat a host refused because it has no agent running for it, or null for any other error. */
export function notRunningSessionId(
	message: string | null | undefined,
): string | null {
	return (message && SESSION_NOT_RUNNING.exec(message)?.[1]) || null;
}

export function promptNotQueuedMessage(itemId: string): string {
	return `prompt ${itemId} is not queued`;
}

/** The queue refused an edit because the prompt already went out. */
export function isPromptNotQueued(message: string | null | undefined): boolean {
	return Boolean(message && PROMPT_NOT_QUEUED.test(message));
}
