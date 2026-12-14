import { Database } from "bun:sqlite";
import { describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import {
	migrateSqlite,
	planFolderMove,
	readBaseline,
	renameEnv,
} from "./migrar-base-a-dolphin";

const baseline = readBaseline(
	resolve(import.meta.dir, "..", "..", "packages", "local-db", "drizzle"),
);

function oldLocalDb(): Database {
	const db = new Database(":memory:");
	for (const entry of baseline) for (const s of entry.statements) db.run(s);
	db.run(
		'ALTER TABLE "worktrees" RENAME COLUMN "created_by_dolphin" TO "created_by_superset"',
	);
	db.run(
		"CREATE TABLE __drizzle_migrations (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at numeric)",
	);
	db.run(
		"INSERT INTO __drizzle_migrations (hash, created_at) VALUES ('old', 1700000000000)",
	);
	return db;
}

const columns = (db: Database) =>
	(db.query('pragma table_info("worktrees")').all() as { name: string }[]).map(
		(c) => c.name,
	);

describe("migrateSqlite", () => {
	it("renames the column and marks the baseline as applied", () => {
		const db = oldLocalDb();
		const result = migrateSqlite(db, baseline, true);
		expect(result).toMatchObject({
			renamed: true,
			applied: true,
			differences: [],
		});
		expect(columns(db)).toContain("created_by_dolphin");
		const marked = db
			.query("select created_at from __drizzle_migrations")
			.all() as {
			created_at: number;
		}[];
		expect(marked.map((r) => Number(r.created_at))).toContain(baseline[0].when);
		expect(migrateSqlite(db, baseline, true)).toMatchObject({
			pending: [],
			applied: false,
		});
	});

	it("changes nothing without apply", () => {
		const db = oldLocalDb();
		expect(migrateSqlite(db, baseline, false)).toMatchObject({
			renamed: true,
			applied: false,
		});
		expect(columns(db)).toContain("created_by_superset");
	});

	it("leaves a database with another shape alone", () => {
		const db = oldLocalDb();
		db.run('ALTER TABLE "worktrees" ADD COLUMN "extra" text');
		const result = migrateSqlite(db, baseline, true);
		expect(result.applied).toBe(false);
		expect(result.differences.some((d) => d.includes("worktrees.extra"))).toBe(
			true,
		);
		expect(columns(db)).toContain("created_by_superset");
	});
});

describe("renameEnv", () => {
	it("renames old keys and data paths, keeping an existing DOLPHIN_ key", () => {
		const { text } = renameEnv(
			[
				"# SUPERSET_X stays in comments",
				"SUPERSET_HOME_DIR=/repo/paradev-dev-data",
				"PARADEV_HOME_DIR=/repo/paradev-dev-data",
				"SUPERSET_PORT_BASE=47100",
				"DOLPHIN_PORT_BASE=47200",
				"OTHER=/home/u/.paradev",
			].join("\n"),
		);
		expect(text).toBe(
			[
				"# SUPERSET_X stays in comments",
				"DOLPHIN_HOME_DIR=/repo/dolphin-dev-data",
				"DOLPHIN_PORT_BASE=47200",
				"OTHER=/home/u/.dolphin",
			].join("\n"),
		);
	});
});

describe("planFolderMove", () => {
	it("moves the whole folder, or entry by entry without overwriting", () => {
		const root = mkdtempSync(join(tmpdir(), "mudanza-"));
		const from = join(root, "old");
		const to = join(root, "new");
		mkdirSync(from);
		writeFileSync(join(from, "a"), "");
		writeFileSync(join(from, "b"), "");
		expect(planFolderMove(from, to).moves).toEqual([{ from, to }]);
		mkdirSync(to);
		writeFileSync(join(to, "b"), "");
		expect(planFolderMove(from, to)).toEqual({
			moves: [{ from: join(from, "a"), to: join(to, "a") }],
			conflicts: [join(from, "b")],
		});
	});
});
