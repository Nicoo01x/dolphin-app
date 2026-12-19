import { afterEach, describe, expect, it } from "bun:test";
import {
	existsSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { OrchestrationPlan } from "@dolphin/shared/orchestration";
import { orchestrationSessionMeta, writeOrchestrationPlugin } from "./launch";

const plan: OrchestrationPlan = {
	summary: "",
	assignments: {
		code: { step: { model: "opus" }, reason: "" },
		tests: { step: { model: "haiku", effort: "low" }, reason: "" },
		explore: { step: { model: "haiku" }, reason: "" },
		mechanical: { step: null, reason: "" },
		docs: { step: null, reason: "" },
		review: { step: null, reason: "" },
	},
};
const onlyCode: OrchestrationPlan = {
	summary: "",
	assignments: {
		...plan.assignments,
		tests: { step: null, reason: "" },
		explore: { step: null, reason: "" },
	},
};

const dirs: string[] = [];
afterEach(() => {
	for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true });
});

describe("orchestrationSessionMeta", () => {
	it("gives each delegated task an agent on its own model", () => {
		const meta = orchestrationSessionMeta(plan) as {
			systemPrompt: { append: string };
			claudeCode: { options: { agents: Record<string, { model: string }> } };
		};
		const { agents } = meta.claudeCode.options;
		expect(Object.keys(agents)).toEqual(["dolphin-tests", "dolphin-explore"]);
		expect(agents["dolphin-tests"]?.model).toBe("haiku");
		expect(meta.systemPrompt.append).toContain("dolphin-tests");
	});

	it("explains the split when every delegated task goes to Codex", () => {
		const meta = orchestrationSessionMeta({
			summary: "",
			assignments: {
				...onlyCode.assignments,
				tests: { step: { agent: "codex", model: "gpt-6-luna" }, reason: "" },
			},
		}) as { systemPrompt: { append: string } };
		expect(meta.systemPrompt.append).toContain("codex exec");
	});

	it("adds nothing when the main chat does it all", () => {
		expect(orchestrationSessionMeta(onlyCode)).toBeUndefined();
	});
});

describe("writeOrchestrationPlugin", () => {
	it("writes the agents and drops the ones a new plan no longer has", () => {
		const dir = mkdtempSync(join(tmpdir(), "dolphin-split-"));
		dirs.push(dir);
		const written = writeOrchestrationPlugin(dir, plan);
		const tests = readFileSync(join(dir, "agents/dolphin-tests.md"), "utf8");
		expect(tests).toContain("model: haiku\neffort: low");
		expect(readFileSync(written?.promptFile ?? "", "utf8")).toContain(
			"dolphin-split:dolphin-tests",
		);
		expect(existsSync(join(dir, ".claude-plugin/plugin.json"))).toBe(true);

		writeOrchestrationPlugin(dir, {
			summary: "",
			assignments: {
				...plan.assignments,
				tests: { step: null, reason: "" },
			},
		});
		expect(readdirSync(join(dir, "agents"))).toEqual(["dolphin-explore.md"]);
	});
});
