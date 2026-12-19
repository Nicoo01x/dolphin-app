import { describe, expect, it } from "bun:test";
import { choiceOf, choiceValue, modelGroups, stepFromValue } from ".";

describe("modelChoices", () => {
	it("names an alias after the newest release of its family", () => {
		expect(choiceOf({ model: "opus" }).label).toBe("Opus 5.5");
		expect(choiceOf({ model: "haiku" }).label).toBe("Haiku 5.5");
		expect(choiceOf({ model: "claude-opus-5" }).label).toBe("Opus 5");
		expect(choiceOf({ agent: "codex", model: "gpt-6-luna" }).label).toBe(
			"GPT-6 Luna",
		);
	});

	it("offers each value once", () => {
		const values = Object.values(modelGroups())
			.flat()
			.map(({ value }) => value);
		expect(new Set(values).size).toBe(values.length);
	});

	it("keeps the effort only while the agent is the same", () => {
		const step = { model: "opus", effort: "high" };
		expect(stepFromValue("claude:haiku", step)).toEqual({
			model: "haiku",
			effort: "high",
		});
		expect(stepFromValue("codex:gpt-6-luna", step)).toEqual({
			agent: "codex",
			model: "gpt-6-luna",
		});
		expect(choiceValue(stepFromValue("codex:gpt-6-luna", step))).toBe(
			"codex:gpt-6-luna",
		);
	});
});
