import type { SessionUsage } from "@dolphin/chat/protocol";
import type { OrchestrationMode } from "@dolphin/shared/orchestration";
import type { TokenTip } from "renderer/stores/token-tips";

const DAY_MS = 24 * 60 * 60_000;
/** How long each tip stays quiet after it was shown. */
const QUIET_MS: Record<TokenTip, number> = {
	split: 7 * DAY_MS,
	compact: DAY_MS,
};
const HEAVY_TOKENS = 150_000;
const HEAVY_SHARE = 0.6;

export interface NextTipInput {
	now: number;
	shownAt: Readonly<Record<TokenTip, number>>;
	turnRunning: boolean;
	canCompact: boolean;
	usage: Pick<SessionUsage, "contextUsed" | "contextSize"> | null;
	/** The project's split, or null while unknown or when it can't have one. */
	split: {
		mode: OrchestrationMode;
		running: boolean;
		planStatus: "suggested" | "applied" | "dismissed" | null;
	} | null;
}

/** The tip that helps right now: compact between turns, split during one. */
export function nextTip(input: NextTipInput): TokenTip | null {
	const { now, shownAt, turnRunning, canCompact, usage, split } = input;
	const due = (tip: TokenTip) => now - shownAt[tip] >= QUIET_MS[tip];
	// The recommendation uses the same corner of the window.
	if (split?.mode === "suggest" && split.planStatus === "suggested")
		return null;
	if (turnRunning) {
		const splitUnused =
			split?.mode === "off" && !split.running && split.planStatus !== "applied";
		return splitUnused && due("split") ? "split" : null;
	}
	const heavy =
		usage !== null &&
		(usage.contextUsed >= HEAVY_TOKENS ||
			usage.contextUsed >= usage.contextSize * HEAVY_SHARE) &&
		usage.contextSize > 0;
	return canCompact && heavy && due("compact") ? "compact" : null;
}
