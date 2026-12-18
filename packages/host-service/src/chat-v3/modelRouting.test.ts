import { Database } from "bun:sqlite";
import { describe, expect, it } from "bun:test";
import { resolve } from "node:path";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import type { HostDb } from "../db";
import * as schema from "../db/schema";
import { modelProfilesRouter } from "../trpc/router/settings/model-profiles";
import type { HostServiceContext } from "../types";
import {
	createModelRouting,
	isPricierModel,
	profileAgentEnv,
} from "./modelRouting";

const MIGRATIONS_FOLDER = resolve(import.meta.dir, "../../drizzle");

async function setup() {
	const sqlite = new Database(":memory:");
	const db = drizzle(sqlite, { schema });
	migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
	db.insert(schema.projects)
		.values({ id: "p1", repoPath: "/repo", name: "repo" })
		.run();
	db.insert(schema.workspaces)
		.values({
			id: "w1",
			projectId: "p1",
			worktreePath: "/repo",
			type: "local",
			branch: "main",
			name: "main",
		} as typeof schema.workspaces.$inferInsert)
		.run();
	const ctx = { db, isAuthenticated: true } as unknown as HostServiceContext;
	const caller = modelProfilesRouter.createCaller(ctx);
	await caller.create({
		name: "Trabajo",
		config: {
			agents: {
				claude: {
					main: { model: "opus", effort: "high" },
					subagents: { model: "sonnet" },
					explore: { model: "haiku" },
					verify: { model: "opus" },
					fallbacks: [{ model: "sonnet" }, { model: "haiku" }],
				},
			},
		},
	});
	return { db: db as unknown as HostDb, caller };
}

describe("createModelRouting", () => {
	it("starts a new chat on the profile's main model and effort", async () => {
		const { db } = await setup();
		const routing = createModelRouting(db);
		expect(
			routing.profileSelections({ scopeId: "w1", harness: "claude-acp" }),
		).toEqual({ modelId: "opus", effortId: "high" });
		expect(
			routing.profileSelections({ scopeId: "w1", harness: "codex-acp" }),
		).toBeNull();
	});

	it("walks the chain and skips a model another chat found spent", async () => {
		const { db } = await setup();
		const routing = createModelRouting(db);
		const first = routing.fallbackFor({ scopeId: "w1", harness: "claude-acp" });
		const second = routing.fallbackFor({
			scopeId: "w1",
			harness: "claude-acp",
		});
		if (!first || !second) throw new Error("expected a fallback");
		expect(first.next({ failedModel: "opus", tried: new Set() })?.model).toBe(
			"sonnet",
		);
		first.markFailed("sonnet", "usage_limit");
		// Cooldowns are shared by every chat on the host.
		expect(second.next({ failedModel: "opus", tried: new Set() })?.model).toBe(
			"haiku",
		);
		expect(first.movesOn("context_too_long")).toBe(false);
		expect(first.movesOn("rate_limit")).toBe(true);
	});

	it("an open chat picks up a chain added after it started", async () => {
		const { db, caller } = await setup();
		const routing = createModelRouting(db);
		const fallback = routing.fallbackFor({
			scopeId: "w1",
			harness: "codex-acp",
		});
		if (!fallback) throw new Error("expected a fallback");
		expect(fallback.next({ failedModel: "gpt-5.5", tried: new Set() })).toBe(
			null,
		);
		const {
			profiles: [profile],
		} = await caller.list();
		if (!profile) throw new Error("expected the profile");
		await caller.update({
			id: profile.id,
			config: {
				agents: {
					...profile.config.agents,
					codex: { fallbacks: [{ model: "gpt-5.4" }] },
				},
			},
		});
		expect(
			fallback.next({ failedModel: "gpt-5.5", tried: new Set() })?.model,
		).toBe("gpt-5.4");
	});
});

describe("profileAgentEnv", () => {
	it("routes Claude's subagents and the explore and verify roles", async () => {
		const { db } = await setup();
		expect(profileAgentEnv(db, "w1", "claude")).toEqual({
			CLAUDE_CODE_SUBAGENT_MODEL: "sonnet",
			DOLPHIN_EXPLORE_MODEL: "haiku",
			DOLPHIN_VERIFY_MODEL: "opus",
		});
		expect(profileAgentEnv(db, "w1", "codex")).toEqual({});
	});
});

describe("isPricierModel", () => {
	it("compares known prices and never guesses", () => {
		expect(isPricierModel("claude", "haiku", "opus")).toBe(true);
		expect(isPricierModel("claude", "opus", "haiku")).toBe(false);
		expect(isPricierModel("claude", "opus", "some-unknown-model")).toBe(false);
		expect(isPricierModel("gemini", "a", "b")).toBe(false);
	});
});
