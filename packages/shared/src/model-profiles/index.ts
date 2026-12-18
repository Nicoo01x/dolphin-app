/**
 * Model profiles: which model and effort each role of an agent uses, plus an
 * ordered fallback chain the chat walks when a model fails for a reason another
 * model can fix (usage limit, sign-in, provider trouble).
 *
 * The idea comes from gentle-shell's agent-model profiles and fallback chains
 * (MIT, see THIRD_PARTY_NOTICES.md); this is an independent implementation for
 * Dolphin's ACP chats.
 *
 * Pure module: the host stores profiles in SQLite, the desktop edits them, and
 * both resolve the effective routing through the functions below.
 */
import { z } from "zod";

/** Most models a fallback chain holds, same bound gentle-shell uses. */
export const MAX_FALLBACK_STEPS = 8;
export const MAX_PROFILE_NAME_LENGTH = 60;

/**
 * Model and effort ids end up in env vars of the command line Dolphin types
 * into a terminal, where quoting differs per shell (cmd, fish). Only the
 * characters real ids use are allowed, so a stored profile can never carry
 * shell syntax.
 */
const SAFE_ID_PATTERN = /^[A-Za-z0-9._:@/[\]-]+$/;

export function isSafeModelId(value: string): boolean {
	return SAFE_ID_PATTERN.test(value);
}

const modelIdSchema = z.string().trim().min(1).max(200).regex(SAFE_ID_PATTERN);
const effortIdSchema = z.string().trim().min(1).max(60).regex(SAFE_ID_PATTERN);

export const modelStepSchema = z.object({
	model: modelIdSchema,
	effort: effortIdSchema.optional(),
});
export type ModelStep = z.infer<typeof modelStepSchema>;

/**
 * Roles a profile can route. `main` is the chat's own model; `subagents` is the
 * default for every subagent the agent spawns; `explore` and `verify` are the
 * models the working method asks the agent to use for those two kinds of
 * delegation (agents that cannot pick a model per subagent ignore them).
 */
export const MODEL_PROFILE_ROLES = [
	"main",
	"subagents",
	"explore",
	"verify",
] as const;
export type ModelProfileRole = (typeof MODEL_PROFILE_ROLES)[number];

export const agentRoutingSchema = z.object({
	main: modelStepSchema.optional(),
	subagents: modelStepSchema.optional(),
	explore: modelStepSchema.optional(),
	verify: modelStepSchema.optional(),
	fallbacks: z
		.array(modelStepSchema)
		.max(MAX_FALLBACK_STEPS)
		.default([])
		.transform(dedupeSteps),
});
export type AgentRouting = z.infer<typeof agentRoutingSchema>;

/** Keyed by agent preset id (`claude`, `codex`, …). */
export const modelProfileConfigSchema = z.object({
	agents: z.record(z.string().min(1).max(60), agentRoutingSchema).default({}),
});
export type ModelProfileConfig = z.infer<typeof modelProfileConfigSchema>;

export const modelProfileNameSchema = z
	.string()
	.trim()
	.min(1)
	.max(MAX_PROFILE_NAME_LENGTH);

export interface ModelProfile {
	id: string;
	name: string;
	config: ModelProfileConfig;
	createdAt: number;
	updatedAt: number;
}

function dedupeSteps(steps: ModelStep[]): ModelStep[] {
	const seen = new Set<string>();
	return steps.filter((step) => {
		const key = step.model.toLowerCase();
		if (seen.has(key)) return false;
		seen.add(key);
		return true;
	});
}

/** Parses a stored config, falling back to an empty one when it is corrupt. */
export function parseModelProfileConfig(
	raw: string | null,
): ModelProfileConfig {
	if (!raw) return { agents: {} };
	try {
		const parsed = modelProfileConfigSchema.safeParse(JSON.parse(raw));
		return parsed.success ? parsed.data : { agents: {} };
	} catch {
		return { agents: {} };
	}
}

export type ProfileSource = "project" | "active" | "none";

export interface EffectiveProfile {
	profile: ModelProfile | null;
	source: ProfileSource;
}

/**
 * The profile a workspace uses: the one pinned to its project wins, then the
 * host's active profile, then none. A pin or active id that points at a
 * deleted profile counts as unset.
 */
export function resolveEffectiveProfile(input: {
	profiles: readonly ModelProfile[];
	activeProfileId: string | null;
	projectProfileId: string | null;
}): EffectiveProfile {
	const byId = (id: string | null) =>
		id ? (input.profiles.find((profile) => profile.id === id) ?? null) : null;
	const pinned = byId(input.projectProfileId);
	if (pinned) return { profile: pinned, source: "project" };
	const active = byId(input.activeProfileId);
	if (active) return { profile: active, source: "active" };
	return { profile: null, source: "none" };
}

export function routingFor(
	profile: ModelProfile | null,
	presetId: string,
): AgentRouting | null {
	return profile?.config.agents[presetId] ?? null;
}

// ---------------------------------------------------------------------------
// Fallback chain

/**
 * Turn failure kinds a different model can plausibly fix. Context overflow,
 * refusals, aborts and unknown errors would fail the same way on another
 * model, so they never move on.
 */
export const FALLBACK_FAILURE_KINDS = [
	"usage_limit",
	"auth",
	"network",
	"rate_limit",
] as const;
export type FallbackFailureKind = (typeof FALLBACK_FAILURE_KINDS)[number];

export function isFallbackFailureKind(
	kind: string | undefined,
): kind is FallbackFailureKind {
	return (
		kind !== undefined &&
		(FALLBACK_FAILURE_KINDS as readonly string[]).includes(kind)
	);
}

/** How long a model that failed is skipped by every chat on the host. */
export function cooldownMsFor(kind: FallbackFailureKind): number {
	// A sign-in problem clears as soon as the person signs in again, so it
	// gets the short pause; only a usage limit keeps a model away for long.
	return kind === "usage_limit" ? 30 * 60_000 : 2 * 60_000;
}

/**
 * Remembers which models failed recently, per agent, so every chat on the host
 * skips them for a while. In memory on purpose: a host restart is a fair
 * moment to try a model again.
 */
export class ModelCooldowns {
	private readonly until = new Map<string, number>();

	constructor(private readonly now: () => number = Date.now) {}

	private key(presetId: string, model: string): string {
		return `${presetId}\u0000${model.toLowerCase()}`;
	}

	mark(presetId: string, model: string, kind: FallbackFailureKind): void {
		this.markUntil(presetId, model, this.now() + cooldownMsFor(kind));
	}

	/** For limits that report their own reset time. */
	markUntil(presetId: string, model: string, untilMs: number): void {
		const key = this.key(presetId, model);
		this.until.set(key, Math.max(this.until.get(key) ?? 0, untilMs));
	}

	isCooling(presetId: string, model: string): boolean {
		const key = this.key(presetId, model);
		const until = this.until.get(key);
		if (until === undefined) return false;
		if (until <= this.now()) {
			this.until.delete(key);
			return false;
		}
		return true;
	}
}

/**
 * The next step to try after `failedModel` failed, or null when the chain is
 * spent. `tried` holds every model already used in this episode (an episode
 * ends when a turn succeeds), so a chain is walked at most once and never
 * loops back to a model that already failed.
 */
export function nextFallbackStep(input: {
	presetId: string;
	chain: readonly ModelStep[];
	failedModel: string | null;
	tried: ReadonlySet<string>;
	cooldowns: ModelCooldowns;
}): ModelStep | null {
	const failed = input.failedModel?.toLowerCase() ?? null;
	for (const step of input.chain) {
		const model = step.model.toLowerCase();
		if (model === failed) continue;
		if (input.tried.has(model)) continue;
		if (input.cooldowns.isCooling(input.presetId, step.model)) continue;
		return step;
	}
	return null;
}
