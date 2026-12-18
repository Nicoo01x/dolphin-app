import type { SessionConfigOption } from "@dolphin/chat/protocol";
import { startOptionId } from "../../harness/acp/startOption";

export type FallbackStep = { model: string; effort?: string };

/**
 * What the host tells a chat about its model fallback chain. The host owns the
 * profiles and the shared cooldowns; the session only asks for the next step
 * and reports what failed.
 */
export type ModelFallback = {
	/** Whether a failure of this kind should move to another model. */
	movesOn(kind: string | undefined): boolean;
	/** The next model to try, or null when the chain is spent. */
	next(input: {
		failedModel: string | null;
		tried: ReadonlySet<string>;
	}): FallbackStep | null;
	/** Remember the model failed, so every chat skips it for a while. */
	markFailed(model: string, kind: string, untilMs?: number): void;
	/** True when `to` costs more per token than `from`. */
	isPricier?(from: string, to: string): boolean;
};

export function modelOption(
	options: readonly SessionConfigOption[] | undefined,
): SessionConfigOption | undefined {
	return options?.find((option) => option.category === "model");
}

export function effortOption(
	options: readonly SessionConfigOption[] | undefined,
): SessionConfigOption | undefined {
	return options?.find((option) => option.category === "thought_level");
}

/** The agent's own id for a model a profile names (`sonnet`, `claude-sonnet-5-5`…). */
export function resolveOptionValue(
	option: SessionConfigOption | undefined,
	wanted: string,
): string | undefined {
	if (!option) return undefined;
	return startOptionId(option.options, wanted);
}

export function fallbackNoticeText(input: {
	fromModel: string;
	toModel: string;
	reason: string;
	pricier: boolean;
}): string {
	const why: Record<string, string> = {
		usage_limit: "it hit its usage limit",
		auth: "its sign-in failed",
		network: "its provider had trouble",
		rate_limit: "it was rate limited",
	};
	const cost = input.pricier ? " The new model costs more per token." : "";
	return `Switched from ${input.fromModel} to ${input.toModel} because ${
		why[input.reason] ?? "it failed"
	}.${cost}`;
}
