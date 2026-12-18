import { presetForAnyHarness } from "@dolphin/chat/core";
import type { ModelFallback, ProfileSelections } from "@dolphin/chat-runtime";
import { getAgentModelSupport } from "@dolphin/shared/agent-models";
import {
	isFallbackFailureKind,
	isSafeModelId,
	ModelCooldowns,
	type ModelStep,
	nextFallbackStep,
	routingFor,
} from "@dolphin/shared/model-profiles";
import type { HostDb } from "../db";
import { activeWorkspacePlan } from "../orchestration/store";
import { resolveWorkspaceModelProfile } from "../trpc/router/settings/model-profiles";
import { matchModelRate } from "../trpc/router/usage/history/pricing";
import type { UsageAgent } from "../trpc/router/usage/types";

const PRICED_AGENTS = new Set<string>([
	"claude",
	"codex",
	"grok",
	"agy",
	"cursor",
	"opencode",
	"copilot",
	"pi",
]);

/**
 * Claude's family aliases (`opus`, `sonnet`…) name whatever release is newest;
 * price them as the newest pinned release of that family Dolphin lists.
 */
function pricedId(presetId: string, model: string): string {
	const lower = model.toLowerCase();
	if (presetId !== "claude" || lower.startsWith("claude-")) return lower;
	const newest = getAgentModelSupport("claude")?.models.find((option) =>
		option.id.startsWith(`claude-${lower}-`),
	);
	return newest?.id ?? lower;
}

/**
 * True when `to` costs more per input token than `from`. Unknown prices never
 * claim anything: a wrong "costs more" note is worse than none.
 */
export function isPricierModel(
	presetId: string,
	from: string,
	to: string,
): boolean {
	if (!PRICED_AGENTS.has(presetId)) return false;
	const agent = presetId as UsageAgent;
	const before = matchModelRate(agent, pricedId(presetId, from));
	const after = matchModelRate(agent, pricedId(presetId, to));
	if (before.approximate || after.approximate) return false;
	return after.inputPerM > before.inputPerM;
}

/** List price per input token of a Claude model, or null when it is unknown. */
export function claudeInputRate(model: string): number | null {
	const rate = matchModelRate("claude", pricedId("claude", model));
	return rate.approximate ? null : rate.inputPerM;
}

/**
 * Wires model profiles into the chat runtime: the model a new chat starts on
 * and the fallback chain it walks. Cooldowns are shared by every chat on the
 * host, so a model one chat found spent is skipped by the others too.
 */
export function createModelRouting(db: HostDb): {
	profileSelections: ProfileSelections;
	fallbackFor: (input: {
		scopeId: string;
		harness: string;
	}) => ModelFallback | undefined;
} {
	const cooldowns = new ModelCooldowns();

	const routing = (scopeId: string, harness: string) => {
		const presetId = presetForAnyHarness(harness);
		if (!presetId) return null;
		const { profile } = resolveWorkspaceModelProfile(db, scopeId);
		const agent = routingFor(profile, presetId);
		return agent ? { presetId, agent } : null;
	};

	return {
		profileSelections: ({ scopeId, harness }) => {
			const planned =
				presetForAnyHarness(harness) === "claude"
					? activeWorkspacePlan(db, scopeId)?.plan.assignments.code.step
					: null;
			const main = planned ?? routing(scopeId, harness)?.agent.main;
			if (!main) return null;
			return {
				modelId: main.model,
				...(main.effort ? { effortId: main.effort } : {}),
			};
		},
		// Every chat of a known agent gets a fallback, even with an empty chain
		// today: the chain is read on each failure, so a profile edited after
		// the chat opened still applies.
		fallbackFor: ({ scopeId, harness }) => {
			const presetId = presetForAnyHarness(harness);
			if (!presetId) return undefined;
			return {
				movesOn: (kind) => isFallbackFailureKind(kind),
				// Read the chain on every failure, so an edit applies to open chats.
				next: ({ failedModel, tried }) => {
					const chain = routing(scopeId, harness)?.agent.fallbacks ?? [];
					return nextFallbackStep({
						presetId,
						chain,
						failedModel,
						tried,
						cooldowns,
					});
				},
				markFailed: (model, kind, untilMs) => {
					if (untilMs !== undefined) {
						cooldowns.markUntil(presetId, model, untilMs);
					} else if (isFallbackFailureKind(kind)) {
						cooldowns.mark(presetId, model, kind);
					}
				},
				isPricier: (from, to) => isPricierModel(presetId, from, to),
			};
		},
	};
}

/**
 * Env a profile adds when an agent launches. Claude Code reads the model for
 * every subagent it spawns from `CLAUDE_CODE_SUBAGENT_MODEL`; the explore and
 * verify models reach the agent through the working method, which tells it to
 * use `DOLPHIN_EXPLORE_MODEL` and `DOLPHIN_VERIFY_MODEL` for those roles.
 */
export function profileAgentEnv(
	db: HostDb,
	workspaceId: string,
	presetId: string | undefined,
): Record<string, string> {
	if (!presetId) return {};
	const { profile } = resolveWorkspaceModelProfile(db, workspaceId);
	const routing = routingFor(profile, presetId);
	if (!routing) return {};
	// These values are typed into a shell, so re-check them here too: a row
	// written before the stricter schema must not reach the command line.
	const safe = (step: ModelStep | undefined) =>
		step && isSafeModelId(step.model) ? step.model : undefined;
	// Claude Code puts this variable above the model each subagent defines, so
	// it would undo an auto orchestration plan.
	const subagents =
		presetId === "claude" && !activeWorkspacePlan(db, workspaceId)
			? safe(routing.subagents)
			: undefined;
	const explore = safe(routing.explore);
	const verify = safe(routing.verify);
	return {
		...(subagents ? { CLAUDE_CODE_SUBAGENT_MODEL: subagents } : {}),
		...(explore ? { DOLPHIN_EXPLORE_MODEL: explore } : {}),
		...(verify ? { DOLPHIN_VERIFY_MODEL: verify } : {}),
	};
}
