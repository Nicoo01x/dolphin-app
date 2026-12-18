import { describe, expect, test } from "bun:test";
import {
	cooldownMsFor,
	isFallbackFailureKind,
	isSafeModelId,
	ModelCooldowns,
	type ModelProfile,
	modelProfileConfigSchema,
	nextFallbackStep,
	parseModelProfileConfig,
	resolveEffectiveProfile,
} from "./index";

function profile(id: string): ModelProfile {
	return { id, name: id, config: { agents: {} }, createdAt: 0, updatedAt: 0 };
}

describe("resolveEffectiveProfile", () => {
	const profiles = [profile("work"), profile("cheap")];

	test("a project pin wins over the active profile", () => {
		const result = resolveEffectiveProfile({
			profiles,
			activeProfileId: "work",
			projectProfileId: "cheap",
		});
		expect(result.source).toBe("project");
		expect(result.profile?.id).toBe("cheap");
	});

	test("falls back to the active profile", () => {
		const result = resolveEffectiveProfile({
			profiles,
			activeProfileId: "work",
			projectProfileId: null,
		});
		expect(result.source).toBe("active");
		expect(result.profile?.id).toBe("work");
	});

	test("a pin to a deleted profile counts as unset", () => {
		const result = resolveEffectiveProfile({
			profiles,
			activeProfileId: "gone",
			projectProfileId: "also-gone",
		});
		expect(result).toEqual({ profile: null, source: "none" });
	});
});

describe("config parsing", () => {
	test("dedupes fallback models case-insensitively", () => {
		const config = modelProfileConfigSchema.parse({
			agents: {
				claude: {
					fallbacks: [
						{ model: "sonnet" },
						{ model: "Sonnet" },
						{ model: "haiku" },
					],
				},
			},
		});
		expect(config.agents.claude?.fallbacks.map((s) => s.model)).toEqual([
			"sonnet",
			"haiku",
		]);
	});

	test("rejects chains longer than eight", () => {
		const fallbacks = Array.from({ length: 9 }, (_, i) => ({ model: `m${i}` }));
		expect(
			modelProfileConfigSchema.safeParse({ agents: { claude: { fallbacks } } })
				.success,
		).toBe(false);
	});

	test("accepts real model ids and rejects shell syntax", () => {
		for (const id of [
			"opus",
			"claude-opus-5-5[1m]",
			"gpt-5.4",
			"openai/gpt-oss:20b",
			"us.anthropic.claude-sonnet-5-5@v1",
		]) {
			expect(isSafeModelId(id)).toBe(true);
		}
		for (const id of ["x';touch pwn;#", "a&b", "a b", "$(id)", "a\nb"]) {
			expect(isSafeModelId(id)).toBe(false);
			expect(
				modelProfileConfigSchema.safeParse({
					agents: { claude: { subagents: { model: id } } },
				}).success,
			).toBe(false);
		}
	});

	test("a stored config with an unsafe model reads as empty", () => {
		const stored = JSON.stringify({
			agents: { claude: { subagents: { model: "x&calc" } } },
		});
		expect(parseModelProfileConfig(stored)).toEqual({ agents: {} });
	});

	test("a corrupt stored config reads as empty", () => {
		expect(parseModelProfileConfig("{not json")).toEqual({ agents: {} });
		expect(parseModelProfileConfig(null)).toEqual({ agents: {} });
	});
});

describe("fallback chain", () => {
	const chain = [{ model: "opus" }, { model: "sonnet" }, { model: "haiku" }];

	test("only fixable failures move on", () => {
		for (const kind of ["usage_limit", "auth", "network", "rate_limit"]) {
			expect(isFallbackFailureKind(kind)).toBe(true);
		}
		for (const kind of ["context_too_long", "refused", "unknown", undefined]) {
			expect(isFallbackFailureKind(kind)).toBe(false);
		}
	});

	test("limits and sign-in cool down 30 minutes, transient errors 2", () => {
		expect(cooldownMsFor("usage_limit")).toBe(30 * 60_000);
		expect(cooldownMsFor("auth")).toBe(2 * 60_000);
		expect(cooldownMsFor("network")).toBe(2 * 60_000);
		expect(cooldownMsFor("rate_limit")).toBe(2 * 60_000);
	});

	test("skips the failed model, tried models and cooling models", () => {
		let now = 0;
		const cooldowns = new ModelCooldowns(() => now);
		cooldowns.mark("claude", "sonnet", "network");
		const step = nextFallbackStep({
			presetId: "claude",
			chain,
			failedModel: "opus",
			tried: new Set(),
			cooldowns,
		});
		expect(step?.model).toBe("haiku");

		now = 2 * 60_000 + 1;
		expect(
			nextFallbackStep({
				presetId: "claude",
				chain,
				failedModel: "opus",
				tried: new Set(),
				cooldowns,
			})?.model,
		).toBe("sonnet");
	});

	test("a chain is walked once per episode", () => {
		const cooldowns = new ModelCooldowns(() => 0);
		expect(
			nextFallbackStep({
				presetId: "claude",
				chain,
				failedModel: "haiku",
				tried: new Set(["opus", "sonnet"]),
				cooldowns,
			}),
		).toBeNull();
	});

	test("cooldowns are per agent", () => {
		const cooldowns = new ModelCooldowns(() => 0);
		cooldowns.mark("claude", "opus", "usage_limit");
		expect(cooldowns.isCooling("claude", "opus")).toBe(true);
		expect(cooldowns.isCooling("codex", "opus")).toBe(false);
	});
});
