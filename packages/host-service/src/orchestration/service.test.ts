import { Database } from "bun:sqlite";
import { describe, expect, it } from "bun:test";
import { resolve } from "node:path";
import type { OrchestrationPlan } from "@dolphin/shared/orchestration";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { createModelRouting, profileAgentEnv } from "../chat-v3/modelRouting";
import type { HostDb } from "../db";
import * as schema from "../db/schema";
import { modelProfilesRouter } from "../trpc/router/settings/model-profiles";
import { orchestrationRouter } from "../trpc/router/settings/orchestration";
import type { HostServiceContext } from "../types";
import { inventoryOf } from "./analyze";
import { OrchestrationAnalyses } from "./service";
import {
	activeWorkspacePlan,
	readStoredPlan,
	writeOrchestrationMode,
} from "./store";

const plan: OrchestrationPlan = {
	summary: "An app",
	assignments: {
		code: { step: { model: "sonnet" }, reason: "" },
		tests: { step: { model: "haiku" }, reason: "" },
		explore: { step: null, reason: "" },
		mechanical: { step: null, reason: "" },
		docs: { step: null, reason: "" },
		review: { step: null, reason: "" },
	},
};

function setup() {
	const raw = drizzle(new Database(":memory:"), { schema });
	migrate(raw, {
		migrationsFolder: resolve(import.meta.dir, "../../drizzle"),
	});
	raw
		.insert(schema.projects)
		.values({ id: "p1", repoPath: "/repo", name: "repo" })
		.run();
	raw
		.insert(schema.workspaces)
		.values({
			id: "w1",
			projectId: "p1",
			worktreePath: "/repo",
			type: "local",
			branch: "main",
			name: "main",
		} as typeof schema.workspaces.$inferInsert)
		.run();
	const db = raw as unknown as HostDb;
	const ctx = { db, isAuthenticated: true } as unknown as HostServiceContext;
	const world = { calls: 0, files: ["package.json"], now: 0, fail: false };
	const analyses = new OrchestrationAnalyses(
		async () => {
			world.calls++;
			if (world.fail) throw new Error("no quota");
			return plan;
		},
		async () => inventoryOf(world.files),
		() => world.now,
	);
	return { db, ctx, world, analyses };
}

describe("OrchestrationAnalyses", () => {
	it("stays quiet while the mode is off", async () => {
		const { db, analyses } = setup();
		expect(await analyses.wanted(db, "p1")).toBe(false);
	});

	it("suggests once and changes nothing until the person accepts", async () => {
		const { db, ctx, analyses, world } = setup();
		writeOrchestrationMode(db, "suggest");
		expect(await analyses.wanted(db, "p1")).toBe(true);
		const running = analyses.start(db, "p1", "English");
		expect(analyses.start(db, "p1", "English")).toBeNull();
		await running;
		expect(world.calls).toBe(1);
		expect(readStoredPlan(db, "p1")?.status).toBe("suggested");
		expect(await analyses.wanted(db, "p1")).toBe(false);
		expect(activeWorkspacePlan(db, "w1")).toBeNull();

		await orchestrationRouter
			.createCaller(ctx)
			.accept({ projectId: "p1", assignments: plan.assignments });
		expect(activeWorkspacePlan(db, "w1")?.plan.summary).toBe("An app");
		expect(readStoredPlan(db, "p1")?.edited).toBe(false);
		writeOrchestrationMode(db, "off");
		expect(activeWorkspacePlan(db, "w1")).toBeNull();
	});

	it("auto applies alone and re-reads a project that changed, never an edited plan", async () => {
		const { db, ctx, analyses, world } = setup();
		writeOrchestrationMode(db, "auto");
		await analyses.start(db, "p1", "English");
		expect(readStoredPlan(db, "p1")?.status).toBe("applied");
		world.now = 8 * 24 * 60 * 60_000;
		expect(await analyses.wanted(db, "p1")).toBe(false);
		world.files = ["package.json", "web/package.json"];
		expect(await analyses.wanted(db, "p1")).toBe(true);

		await orchestrationRouter.createCaller(ctx).accept({
			projectId: "p1",
			assignments: {
				...plan.assignments,
				docs: { step: { model: "haiku" }, reason: "" },
			},
		});
		expect(await analyses.wanted(db, "p1")).toBe(false);
	});

	it("turning auto on applies what was waiting but not what was dismissed", async () => {
		const { db, ctx, analyses } = setup();
		writeOrchestrationMode(db, "suggest");
		await analyses.start(db, "p1", "English");
		const caller = orchestrationRouter.createCaller(ctx);
		await caller.dismiss({ projectId: "p1" });
		await caller.setMode({ mode: "auto" });
		expect(readStoredPlan(db, "p1")?.status).toBe("dismissed");
	});

	it("keeps an exact version, its effort and a task on Codex", async () => {
		const { db, ctx, analyses } = setup();
		writeOrchestrationMode(db, "suggest");
		await analyses.start(db, "p1", "English");
		const caller = orchestrationRouter.createCaller(ctx);
		const code = {
			step: { model: "claude-opus-5-5", effort: "high" },
			reason: "",
		};
		const tests = {
			step: { agent: "codex" as const, model: "gpt-6-luna", effort: "low" },
			reason: "",
		};
		await caller.accept({
			projectId: "p1",
			assignments: { ...plan.assignments, code, tests },
		});
		const status = await caller.project({ projectId: "p1" });
		expect(status.plan?.assignments.code).toEqual(code);
		expect(status.plan?.assignments.tests).toEqual(tests);
		expect(status.rates["claude-haiku-5-5"]).toBe(status.rates.haiku as number);

		expect((await caller.get()).useCodex).toBe(false);
		await caller.setUseCodex({ useCodex: true });
		await caller.setMode({ mode: "auto" });
		expect(await caller.get()).toMatchObject({ useCodex: true, mode: "auto" });
	});

	it("reports a failure and does not retry on its own", async () => {
		const { db, analyses, world } = setup();
		writeOrchestrationMode(db, "auto");
		world.fail = true;
		await analyses.start(db, "p1", "English");
		expect(analyses.state("p1")).toEqual({ running: false, error: "no quota" });
		expect(await analyses.wanted(db, "p1")).toBe(false);
	});
});

describe("an applied plan", () => {
	it("sets the chat's model and stops the profile's subagent variable", async () => {
		const { db, ctx, analyses } = setup();
		await modelProfilesRouter.createCaller(ctx).create({
			name: "Work",
			config: {
				agents: {
					claude: {
						main: { model: "opus" },
						fallbacks: [],
						subagents: { model: "opus" },
					},
				},
			},
		});
		const selected = () =>
			createModelRouting(db).profileSelections({
				scopeId: "w1",
				harness: "claude-acp",
			});
		const env = () => profileAgentEnv(db, "w1", "claude");
		expect(JSON.stringify(selected())).toContain("opus");
		expect(env().CLAUDE_CODE_SUBAGENT_MODEL).toBe("opus");

		writeOrchestrationMode(db, "auto");
		await analyses.start(db, "p1", "English");
		expect(JSON.stringify(selected())).toContain("sonnet");
		expect(env().CLAUDE_CODE_SUBAGENT_MODEL).toBeUndefined();
	});
});
