import { describe, expect, it } from "bun:test";
import { analysisPrompt, inventoryOf, planFromCliOutput } from "./analyze";

const answer = {
	summary: "A monorepo with a desktop app",
	code: { model: "opus", reason: "Hard code" },
	tests: { model: "haiku", reason: "Long logs" },
	explore: { model: "haiku", reason: "Many files" },
	mechanical: { model: "sonnet", reason: "17 languages" },
	docs: { model: "haiku", reason: "Short texts" },
	review: { model: "main", reason: "Small changes" },
};

describe("planFromCliOutput", () => {
	it("reads the structured answer of a result object or an event list", () => {
		const result = { type: "result", structured_output: answer };
		for (const output of [result, [{ type: "system" }, result]]) {
			const plan = planFromCliOutput(JSON.stringify(output));
			expect(plan.assignments.tests.step).toEqual({ model: "haiku" });
			expect(plan.assignments.review.step).toBeNull();
		}
	});

	it("surfaces what Claude says when the turn fails", () => {
		expect(() =>
			planFromCliOutput(
				JSON.stringify({ type: "result", is_error: true, result: "Limit" }),
			),
		).toThrow("Limit");
	});

	it("rejects text and incomplete answers", () => {
		expect(() => planFromCliOutput("hello")).toThrow("readable");
		expect(() =>
			planFromCliOutput(JSON.stringify({ structured_output: { summary: "" } })),
		).toThrow("usable");
	});
});

describe("inventoryOf", () => {
	const files = ["package.json", "src/a/one.ts", "src/b/two.ts", "README.md"];

	it("keeps its fingerprint when only files inside folders change", () => {
		const base = inventoryOf(files).fingerprint;
		expect(inventoryOf([...files, "src/a/three.ts"]).fingerprint).toBe(base);
		expect(inventoryOf([...files, "web/package.json"]).fingerprint).not.toBe(
			base,
		);
	});

	it("feeds the prompt", () => {
		const prompt = analysisPrompt(inventoryOf(files), "Spanish");
		expect(prompt).toContain("4 files");
		expect(prompt).toContain("src/a 1");
		expect(prompt).toContain("Answer in Spanish");
	});
});
