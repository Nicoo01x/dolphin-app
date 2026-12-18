import { describe, expect, it } from "bun:test";
import {
	ORCHESTRATION_TASKS,
	orchestrationAgents,
	orchestrationPrompt,
	parseOrchestrationPlan,
	planFromAnswer,
} from ".";

const answer = {
	summary: "Electron monorepo",
	code: { model: "opus", reason: "Hard code" },
	tests: { model: "haiku", reason: "Only runs commands" },
	explore: { model: "haiku", reason: "Reads" },
	mechanical: { model: "sonnet", reason: "Edits" },
	docs: { model: "main", reason: "Few docs" },
	review: { model: "sonnet", reason: "Second look" },
};

describe("planFromAnswer", () => {
	it("keeps each task's model and reads 'main' as not delegated", () => {
		const plan = planFromAnswer(answer);
		expect(plan?.assignments.tests.step).toEqual({ model: "haiku" });
		expect(plan?.assignments.docs.step).toBeNull();
		expect(parseOrchestrationPlan(JSON.stringify(plan))).toEqual(plan);
	});

	it("rejects an unknown model, a missing task and code left to 'main'", () => {
		expect(
			planFromAnswer({ ...answer, tests: { model: "gpt", reason: "" } }),
		).toBeNull();
		const { review: _, ...missing } = answer;
		expect(planFromAnswer(missing)).toBeNull();
		expect(
			planFromAnswer({ ...answer, code: { model: "main", reason: "" } }),
		).toBeNull();
	});

	it("covers every task", () => {
		expect(Object.keys(planFromAnswer(answer)?.assignments ?? {})).toEqual([
			...ORCHESTRATION_TASKS,
		]);
	});
});

describe("orchestrationAgents", () => {
	const plan = planFromAnswer(answer);
	if (!plan) throw new Error("plan expected");

	it("defines one agent per delegated task, on its own model", () => {
		expect(orchestrationAgents(plan).map((a) => [a.name, a.model])).toEqual([
			["dolphin-tests", "haiku"],
			["dolphin-explore", "haiku"],
			["dolphin-mechanical", "sonnet"],
			["dolphin-review", "sonnet"],
		]);
	});

	it("names only the delegated agents in the prompt", () => {
		const prompt = orchestrationPrompt(plan, "x:");
		expect(prompt).toContain("`x:dolphin-tests`");
		expect(prompt).not.toContain("dolphin-docs");
	});

	it("says nothing when no task is delegated", () => {
		const none = { step: null, reason: "" };
		expect(
			orchestrationPrompt({
				summary: "",
				assignments: {
					code: { step: { model: "opus" }, reason: "" },
					tests: none,
					explore: none,
					mechanical: none,
					docs: none,
					review: none,
				},
			}),
		).toBe("");
	});
});
