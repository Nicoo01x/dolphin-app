import { Database } from "bun:sqlite";
import { describe, expect, it } from "bun:test";
import { resolve } from "node:path";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import * as schema from "../../../db/schema";
import type { HostServiceContext } from "../../../types";
import {
	modelProfilesRouter,
	resolveWorkspaceModelProfile,
} from "./model-profiles";

const MIGRATIONS_FOLDER = resolve(import.meta.dir, "../../../../drizzle");

function setup() {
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
	return {
		db: db as unknown as HostServiceContext["db"],
		caller: modelProfilesRouter.createCaller(ctx),
	};
}

const claudeChain = {
	agents: {
		claude: {
			main: { model: "opus", effort: "high" },
			fallbacks: [{ model: "sonnet" }, { model: "haiku" }],
		},
	},
};

describe("modelProfilesRouter", () => {
	it("the first profile becomes the active one", async () => {
		const { caller } = setup();
		const { id } = await caller.create({
			name: "Trabajo",
			config: claudeChain,
		});
		const second = await caller.create({ name: "Barato" });
		const list = await caller.list();
		expect(list.activeProfileId).toBe(id);
		expect(list.profiles.map((p) => p.name)).toEqual(["Trabajo", "Barato"]);
		expect(second.id).not.toBe(id);
	});

	it("rejects duplicate names regardless of case", async () => {
		const { caller } = setup();
		await caller.create({ name: "Trabajo" });
		await expect(caller.create({ name: "trabajo" })).rejects.toThrow(
			"already exists",
		);
	});

	it("copies another profile's routing", async () => {
		const { caller } = setup();
		const { id } = await caller.create({ name: "A", config: claudeChain });
		await caller.create({ name: "B", copyFromId: id });
		const b = (await caller.list()).profiles.find((p) => p.name === "B");
		expect(b?.config.agents.claude?.fallbacks.map((s) => s.model)).toEqual([
			"sonnet",
			"haiku",
		]);
	});

	it("a project pin wins over the active profile", async () => {
		const { caller, db } = setup();
		const work = await caller.create({ name: "Trabajo", config: claudeChain });
		const cheap = await caller.create({ name: "Barato" });
		expect((await caller.resolve({ projectId: "p1" })).source).toBe("active");

		await caller.setProjectPin({ projectId: "p1", profileId: cheap.id });
		const pinned = await caller.resolve({ projectId: "p1" });
		expect(pinned.source).toBe("project");
		expect(pinned.profile?.id).toBe(cheap.id);
		expect(resolveWorkspaceModelProfile(db, "w1").profile?.id).toBe(cheap.id);

		await caller.setProjectPin({ projectId: "p1", profileId: null });
		expect((await caller.resolve({ projectId: "p1" })).profile?.id).toBe(
			work.id,
		);
	});

	it("deleting a profile clears the pins and the active choice", async () => {
		const { caller } = setup();
		const { id } = await caller.create({ name: "Trabajo" });
		await caller.setProjectPin({ projectId: "p1", profileId: id });
		await caller.delete({ id });
		const resolved = await caller.resolve({ projectId: "p1" });
		expect(resolved).toEqual({
			profile: null,
			source: "none",
			projectPinId: null,
		});
		expect((await caller.list()).activeProfileId).toBeNull();
	});

	it("updates the name and the routing", async () => {
		const { caller } = setup();
		const { id } = await caller.create({ name: "Trabajo" });
		await caller.update({ id, name: "Diario", config: claudeChain });
		const [profile] = (await caller.list()).profiles;
		expect(profile?.name).toBe("Diario");
		expect(profile?.config.agents.claude?.main?.model).toBe("opus");
	});

	it("refuses to pin or activate an unknown profile", async () => {
		const { caller } = setup();
		await expect(caller.setActive({ id: "nope" })).rejects.toThrow("not found");
		await expect(
			caller.setProjectPin({ projectId: "p1", profileId: "nope" }),
		).rejects.toThrow("not found");
	});
});
