import { describe, expect, it } from "bun:test";
import {
	codexAnalysisModels,
	orchestrationAgents,
	orchestrationAnswerJsonSchema,
	orchestrationAssignmentsSchema,
	orchestrationPrompt,
	planFromAnswer,
} from ".";

const luna = codexAnalysisModels().find((id) => id.endsWith("-luna")) ?? "";
const lunaId = luna.replace("codex/", "");
const plan = planFromAnswer({
	summary: "",
	code: { model: "opus", reason: "" },
	tests: { model: luna, reason: "" },
	explore: { model: luna, reason: "" },
	mechanical: { model: "haiku", reason: "" },
	docs: { model: "main", reason: "" },
	review: { model: "main", reason: "" },
});
if (!plan) throw new Error("plan expected");

describe("tasks on Codex", () => {
	it("offers Codex to the analysis only when asked, and never for the code", () => {
		const enums = (useCodex: boolean) =>
			JSON.stringify(orchestrationAnswerJsonSchema(useCodex));
		expect(enums(false)).not.toContain("codex/");
		expect(enums(true)).toContain(luna);
		expect(codexAnalysisModels().join()).not.toContain("astra");
	});

	it("stores the agent apart from the model", () => {
		expect(plan.assignments.tests.step).toEqual({
			agent: "codex",
			model: lunaId,
		});
	});

	it("runs a command instead of a subagent, writing only where the task needs it", () => {
		expect(orchestrationAgents(plan).map(({ name }) => name)).toEqual([
			"dolphin-mechanical",
		]);
		const prompt = orchestrationPrompt(plan);
		expect(prompt).toContain(`-s workspace-write -m ${lunaId} -`);
		expect(prompt).toContain(`-s read-only -m ${lunaId} -`);
	});

	it("passes the effort, and drops one that is not a plain word", () => {
		const withEffort = (effort: string) =>
			orchestrationPrompt({
				...plan,
				assignments: {
					...plan.assignments,
					tests: {
						step: { agent: "codex", model: lunaId, effort },
						reason: "",
					},
				},
			});
		expect(withEffort("low")).toContain("-c model_reasoning_effort=low -");
		expect(withEffort("low; rm -rf .")).not.toContain("rm -rf");
	});

	it("keeps the code on Claude", () => {
		expect(
			orchestrationAssignmentsSchema.safeParse({
				...plan.assignments,
				code: { step: { agent: "codex", model: lunaId }, reason: "" },
			}).success,
		).toBe(false);
	});
});
