const DEFAULT_TIMEOUT_MS = 20_000;
const DEFAULT_INTERVAL_MS = 1_000;

/** The host registers right after it starts, so the first checks can miss it. */
export async function waitUntilOnline({
	isOnline,
	signal,
	timeoutMs = DEFAULT_TIMEOUT_MS,
	intervalMs = DEFAULT_INTERVAL_MS,
}: {
	isOnline: () => Promise<boolean>;
	signal: AbortSignal;
	timeoutMs?: number;
	intervalMs?: number;
}): Promise<boolean> {
	const deadline = Date.now() + timeoutMs;
	while (!signal.aborted) {
		// One failed check says nothing about the computer, so it only costs a turn.
		if (await isOnline().catch(() => false)) return true;
		if (Date.now() + intervalMs > deadline) return false;
		await Bun.sleep(intervalMs);
	}
	return false;
}
