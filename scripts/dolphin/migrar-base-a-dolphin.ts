#!/usr/bin/env bun
/**
 * Moves an existing install's data onto the renamed Dolphin baseline.
 *
 * The rename squashed the migration history of packages/db and
 * packages/local-db into a fresh baseline and renamed three stored names
 * (`chats.agents.paradev_access`, the `superset` value of `auth.task_tracker`
 * and `worktrees.created_by_superset`). A database built by the old history
 * would otherwise try to run the baseline on top of itself and fail, and the
 * new code would not find the renamed columns.
 *
 * What it does, each step idempotent:
 *  1. folders: `paradev-dev-data` -> `dolphin-dev-data` in the repo, and the
 *     entries of `~/.paradev` into `~/.dolphin` (never overwriting one).
 *  2. `.env`: `SUPERSET_*` / `PARADEV_*` keys -> `DOLPHIN_*`, and the data
 *     folder paths in values.
 *  3. every local.db it finds: backup, rename, check the shape against a
 *     database built from the baseline, mark the baseline as applied.
 *  4. Postgres: backup with pg_dump, same rename / check / mark.
 *
 * Without `--aplicar` it only reports what it would do. Close Dolphin first.
 *
 *   bun scripts/dolphin/migrar-base-a-dolphin.ts            # report
 *   bun scripts/dolphin/migrar-base-a-dolphin.ts --aplicar  # do it
 */
import { Database } from "bun:sqlite";
import { createHash } from "node:crypto";
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	renameSync,
	writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { assertLocalDatabaseUrl } from "./env-file";
import {
	fixWorktrees,
	hostDatabases,
	moveAll,
	pathPairs,
	planTranscriptMoves,
	rewritePaths,
} from "./mudanza-espacios";

const ROOT = resolve(import.meta.dir, "..", "..");
const PG_MIGRATIONS = join(ROOT, "packages", "db", "drizzle");
const SQLITE_MIGRATIONS = join(ROOT, "packages", "local-db", "drizzle");

export interface BaselineEntry {
	hash: string;
	when: number;
	tag: string;
	statements: string[];
}

/** The journal entries of a drizzle folder, hashed exactly like drizzle-orm/migrator. */
export function readBaseline(folder: string): BaselineEntry[] {
	const journal = JSON.parse(
		readFileSync(join(folder, "meta", "_journal.json"), "utf8"),
	) as { entries: { when: number; tag: string }[] };
	return journal.entries.map(({ when, tag }) => {
		const query = readFileSync(join(folder, `${tag}.sql`), "utf8");
		return {
			hash: createHash("sha256").update(query).digest("hex"),
			when,
			tag,
			statements: query
				.split("--> statement-breakpoint")
				.filter((s) => s.trim()),
		};
	});
}

// ---------------------------------------------------------------- folders

export interface FolderMove {
	from: string;
	to: string;
}

/**
 * Plans moving `from` into `to`: the whole folder when `to` is missing,
 * otherwise entry by entry. An entry already present in `to` is a conflict
 * and stays where it is.
 */
export function planFolderMove(from: string, to: string) {
	const moves: FolderMove[] = [];
	const conflicts: string[] = [];
	if (!existsSync(from)) return { moves, conflicts };
	if (!existsSync(to)) return { moves: [{ from, to }], conflicts };
	for (const name of readdirSync(from)) {
		const target = join(to, name);
		if (existsSync(target)) conflicts.push(join(from, name));
		else moves.push({ from: join(from, name), to: target });
	}
	return { moves, conflicts };
}

// ---------------------------------------------------------------- .env

const OLD_KEY = /^(SUPERSET|PARADEV)_([A-Za-z0-9_]*)=(.*)$/;

/** Renames the old env keys and data paths. Keeps an existing DOLPHIN_ key over an old one. */
export function renameEnv(text: string): { text: string; changes: string[] } {
	const changes: string[] = [];
	const lines = text.split(/\r?\n/);
	const present = new Set(
		lines.map((l) => /^([A-Za-z_][A-Za-z0-9_]*)=/.exec(l)?.[1]).filter(Boolean),
	);
	const out: string[] = [];
	for (const line of lines) {
		const match = OLD_KEY.exec(line);
		let next = line;
		if (match) {
			const key = `DOLPHIN_${match[2]}`;
			if (present.has(key)) {
				changes.push(`${match[1]}_${match[2]} quitada (ya existe ${key})`);
				continue;
			}
			present.add(key);
			next = `${key}=${match[3]}`;
			changes.push(`${match[1]}_${match[2]} -> ${key}`);
		}
		if (!next.startsWith("#")) {
			const replaced = next
				.replaceAll("paradev-dev-data", "dolphin-dev-data")
				.replaceAll("/.paradev/", "/.dolphin/")
				.replace(/\/\.paradev$/, "/.dolphin");
			if (replaced !== next) changes.push(`ruta en ${replaced.split("=")[0]}`);
			next = replaced;
		}
		out.push(next);
	}
	return { text: out.join(text.includes("\r\n") ? "\r\n" : "\n"), changes };
}

// ---------------------------------------------------------------- sqlite

type Sqlite = Database;

function sqliteShape(db: Sqlite): string[] {
	const out: string[] = [];
	const tables = db
		.query(
			"select name from sqlite_master where type = 'table' and name not like 'sqlite_%' and name != '__drizzle_migrations'",
		)
		.all() as { name: string }[];
	for (const { name } of tables) {
		for (const c of db.query(`pragma table_xinfo("${name}")`).all() as {
			name: string;
			type: string;
			notnull: number;
			dflt_value: unknown;
			pk: number;
		}[]) {
			out.push(
				`${name}.${c.name} ${c.type} ${c.notnull} ${c.dflt_value} ${c.pk}`,
			);
		}
	}
	const indexes = db
		.query(
			"select name, sql from sqlite_master where type = 'index' and sql is not null",
		)
		.all() as { name: string; sql: string }[];
	for (const i of indexes) out.push(`index ${i.sql.replace(/\s+/g, " ")}`);
	return out.sort();
}

function sqliteColumns(db: Sqlite, table: string): string[] {
	return (
		db.query(`pragma table_info("${table}")`).all() as { name: string }[]
	).map((c) => c.name);
}

export interface SqliteResult {
	renamed: boolean;
	pending: string[];
	applied: boolean;
	differences: string[];
}

/**
 * Renames and marks one local.db in a transaction, committing only when its
 * shape matches a database built from the baseline. A database the baseline
 * already marks is left alone.
 */
export function migrateSqlite(
	db: Sqlite,
	baseline: BaselineEntry[],
	apply: boolean,
): SqliteResult {
	const hasJournal = db
		.query("select 1 from sqlite_master where name = '__drizzle_migrations'")
		.get();
	const recorded = new Set(
		hasJournal
			? (
					db.query("select created_at from __drizzle_migrations").all() as {
						created_at: number | string;
					}[]
				).map((r) => Number(r.created_at))
			: [],
	);
	const missing = baseline.filter((e) => !recorded.has(e.when));
	const pending = missing.map((e) => e.tag);
	if (missing.length === 0)
		return { renamed: false, pending, applied: false, differences: [] };

	const fresh = new Database(":memory:");
	for (const entry of baseline) for (const s of entry.statements) fresh.run(s);
	const expected = sqliteShape(fresh);
	fresh.close();

	db.run("BEGIN");
	try {
		const renamed = sqliteColumns(db, "worktrees").includes(
			"created_by_superset",
		);
		if (renamed) {
			db.run(
				'ALTER TABLE "worktrees" RENAME COLUMN "created_by_superset" TO "created_by_dolphin"',
			);
		}
		const actual = sqliteShape(db);
		const differences = diffLines(actual, expected);
		if (differences.length > 0 || !apply) {
			db.run("ROLLBACK");
			return { renamed, pending, applied: false, differences };
		}
		db.run(
			"CREATE TABLE IF NOT EXISTS __drizzle_migrations (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at numeric)",
		);
		for (const entry of missing) {
			db.query(
				'INSERT INTO __drizzle_migrations ("hash", "created_at") VALUES (?, ?)',
			).run(entry.hash, entry.when);
		}
		db.run("COMMIT");
		return { renamed, pending, applied: true, differences };
	} catch (error) {
		db.run("ROLLBACK");
		throw error;
	}
}

// ---------------------------------------------------------------- postgres

const PG_SHAPE = `
	select 'col ' || table_schema || '.' || table_name || '.' || column_name || ' ' || udt_name || ' ' || is_nullable || ' ' || coalesce(column_default, '') as line
	from information_schema.columns where table_schema not in ('pg_catalog', 'information_schema', 'drizzle')
	union all
	select 'idx ' || schemaname || ' ' || indexdef from pg_indexes where schemaname not in ('pg_catalog', 'drizzle')
	union all
	select 'enum ' || n.nspname || '.' || t.typname || ' ' || string_agg(e.enumlabel, ',' order by e.enumsortorder)
	from pg_type t join pg_enum e on e.enumtypid = t.oid join pg_namespace n on n.oid = t.typnamespace group by n.nspname, t.typname
	union all
	select 'fn ' || n.nspname || '.' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')'
	from pg_proc p join pg_namespace n on n.oid = p.pronamespace
	where n.nspname not in ('pg_catalog', 'information_schema') and n.nspname not like 'pg_%'
	  and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')`;

type PgQuery = {
	unsafe: (q: string, params?: unknown[]) => Promise<unknown[]>;
};

async function pgShape(sql: PgQuery): Promise<string[]> {
	const rows = (await sql.unsafe(PG_SHAPE)) as { line: string }[];
	return rows
		.map((r) => r.line)
		.filter((l) => !/webhook_payloads_p?\d/.test(l))
		.sort();
}

export interface PgResult {
	renamedColumn: boolean;
	renamedEnum: boolean;
	pending: string[];
	applied: boolean;
	differences: string[];
}

/**
 * Same as migrateSqlite for Postgres. The expected shape comes from a
 * scratch database on the same server built from the baseline, dropped
 * afterwards.
 */
export async function migratePostgres(
	url: string,
	baseline: BaselineEntry[],
	apply: boolean,
): Promise<PgResult> {
	const sql = new Bun.SQL(url);
	try {
		await sql.unsafe('CREATE SCHEMA IF NOT EXISTS "drizzle"');
		await sql.unsafe(
			'CREATE TABLE IF NOT EXISTS "drizzle"."__drizzle_migrations" (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint)',
		);
		const recorded = new Set(
			(
				(await sql.unsafe(
					'select created_at from "drizzle"."__drizzle_migrations"',
				)) as {
					created_at: string;
				}[]
			).map((r) => Number(r.created_at)),
		);
		const missing = baseline.filter((e) => !recorded.has(e.when));
		const pending = missing.map((e) => e.tag);
		if (missing.length === 0) {
			return {
				renamedColumn: false,
				renamedEnum: false,
				pending,
				applied: false,
				differences: [],
			};
		}

		const expected = await expectedPgShape(url, baseline);
		let result: PgResult = {
			renamedColumn: false,
			renamedEnum: false,
			pending,
			applied: false,
			differences: [],
		};
		await sql
			.begin(async (tx) => {
				const column = await tx.unsafe(
					"select 1 from information_schema.columns where table_schema = 'chats' and table_name = 'agents' and column_name = 'paradev_access'",
				);
				if (column.length > 0) {
					await tx.unsafe(
						'ALTER TABLE "chats"."agents" RENAME COLUMN "paradev_access" TO "dolphin_access"',
					);
				}
				const value = await tx.unsafe(
					"select 1 from pg_enum e join pg_type t on t.oid = e.enumtypid join pg_namespace n on n.oid = t.typnamespace where n.nspname = 'auth' and t.typname = 'task_tracker' and e.enumlabel = 'superset'",
				);
				if (value.length > 0) {
					await tx.unsafe(
						`ALTER TYPE "auth"."task_tracker" RENAME VALUE 'superset' TO 'dolphin'`,
					);
					await tx.unsafe(
						`ALTER TABLE "auth"."organizations" ALTER COLUMN "task_tracker" SET DEFAULT 'dolphin'`,
					);
				}
				const differences = diffLines(await pgShape(tx), expected);
				result = {
					renamedColumn: column.length > 0,
					renamedEnum: value.length > 0,
					pending,
					applied: false,
					differences,
				};
				if (differences.length > 0 || !apply) throw new Rollback();
				for (const entry of missing) {
					await tx.unsafe(
						'insert into "drizzle"."__drizzle_migrations" ("hash", "created_at") values ($1, $2)',
						[entry.hash, entry.when],
					);
				}
				result.applied = true;
			})
			.catch((error) => {
				if (!(error instanceof Rollback)) throw error;
			});
		return result;
	} finally {
		await sql.close();
	}
}

class Rollback extends Error {}

async function expectedPgShape(
	url: string,
	baseline: BaselineEntry[],
): Promise<string[]> {
	const scratch = `dolphin_baseline_check_${process.pid}`;
	const adminUrl = new URL(url);
	adminUrl.pathname = "/postgres";
	const admin = new Bun.SQL(adminUrl.toString());
	await admin.unsafe(`create database "${scratch}"`);
	try {
		const scratchUrl = new URL(url);
		scratchUrl.pathname = `/${scratch}`;
		const db = new Bun.SQL(scratchUrl.toString());
		try {
			await db.begin(async (tx) => {
				for (const entry of baseline)
					for (const s of entry.statements) await tx.unsafe(s);
			});
			return await pgShape(db);
		} finally {
			await db.close();
		}
	} finally {
		await admin.unsafe(`drop database if exists "${scratch}"`);
		await admin.close();
	}
}

// ---------------------------------------------------------------- shared

export function diffLines(actual: string[], expected: string[]): string[] {
	const a = new Set(actual);
	const e = new Set(expected);
	return [
		...actual.filter((l) => !e.has(l)).map((l) => `sobra:  ${l}`),
		...expected.filter((l) => !a.has(l)).map((l) => `falta:  ${l}`),
	];
}

function describe(
	apply: boolean,
	pending: string[],
	renames: (string | false)[],
): string {
	if (pending.length === 0) return "ya está al día";
	const steps = [
		...renames.filter(Boolean),
		`marcar ${pending.join(", ")} como aplicadas`,
	];
	return `${apply ? "hecho" : "haría"}: ${steps.join("; ")}`;
}

function stamp(): string {
	return new Date().toISOString().replace(/[:.]/g, "-");
}

function findPgDump(explicit: string | undefined): string | null {
	const candidates = [
		explicit,
		Bun.which("pg_dump"),
		"D:/progressql/bin/pg_dump.exe",
		"C:/Program Files/PostgreSQL/18/bin/pg_dump.exe",
		"/usr/bin/pg_dump",
	];
	return candidates.find((c): c is string => !!c && existsSync(c)) ?? null;
}

async function dolphinIsRunning(envText: string): Promise<boolean> {
	const base = Number(
		/^(?:DOLPHIN|SUPERSET)_PORT_BASE=(\d+)/m.exec(envText)?.[1] ?? 47100,
	);
	for (const port of [base + 1, base + 5]) {
		try {
			await fetch(`http://localhost:${port}`, {
				signal: AbortSignal.timeout(800),
			});
			return true;
		} catch {
			// Not listening.
		}
	}
	return false;
}

async function main() {
	const { values: args } = parseArgs({
		options: {
			aplicar: { type: "boolean", default: false },
			pg: {
				type: "string",
				default: "postgres://postgres@localhost:5432/dolphin",
			},
			"sin-postgres": { type: "boolean", default: false },
			"pg-dump": { type: "string" },
			respaldos: { type: "string", default: join(ROOT, "respaldos-mudanza") },
		},
	});
	const apply = args.aplicar as boolean;
	const backups = join(args.respaldos as string, stamp());
	const log = (s: string) => console.log(`[mudanza] ${s}`);
	log(
		apply
			? "modo APLICAR"
			: "modo informe (nada cambia; --aplicar para hacerlo)",
	);

	const envPath = join(ROOT, ".env");
	const envText = existsSync(envPath) ? readFileSync(envPath, "utf8") : "";
	if (apply && (await dolphinIsRunning(envText))) {
		throw new Error(
			"Dolphin está abierto (responde la API o Vite): cerralo y volvé a correr esto.",
		);
	}
	if (apply) mkdirSync(backups, { recursive: true });

	// 1. folders
	const folderPlans = [
		planFolderMove(
			join(ROOT, "paradev-dev-data"),
			join(ROOT, "dolphin-dev-data"),
		),
		planFolderMove(join(homedir(), ".paradev"), join(homedir(), ".dolphin")),
	];
	for (const { moves, conflicts } of folderPlans) {
		for (const m of moves) {
			log(`carpeta: ${m.from} -> ${m.to}`);
			if (apply) renameSync(m.from, m.to);
		}
		for (const c of conflicts)
			log(`carpeta: ${c} queda donde está (ya existe en destino)`);
	}

	// 2. .env
	if (envText) {
		const { text, changes } = renameEnv(envText);
		for (const c of changes) log(`.env: ${c}`);
		if (apply && changes.length > 0) {
			copyFileSync(envPath, join(backups, "env"));
			writeFileSync(envPath, text);
		}
	}

	// 3. local.db files (after the folder move, so look in both places)
	const sqliteBaseline = readBaseline(SQLITE_MIGRATIONS);
	const dbFiles = [
		join(ROOT, "dolphin-dev-data", "local.db"),
		join(ROOT, "paradev-dev-data", "local.db"),
		join(homedir(), ".dolphin", "local.db"),
		join(homedir(), ".paradev", "local.db"),
	].filter((p, i, all) => existsSync(p) && all.indexOf(p) === i);
	for (const [i, file] of dbFiles.entries()) {
		const db = new Database(file);
		try {
			if (apply)
				db.run(
					`VACUUM INTO '${join(backups, `local-${i}.db`).replaceAll("'", "''")}'`,
				);
			const r = migrateSqlite(db, sqliteBaseline, apply);
			if (r.differences.length > 0) {
				log(`${file}: NO coincide con la base nueva, se deja como estaba:`);
				for (const d of r.differences) log(`  ${d}`);
			} else {
				log(
					`${file}: ${describe(apply, r.pending, [r.renamed && "created_by_superset -> created_by_dolphin"])}`,
				);
			}
		} finally {
			db.close();
		}
	}

	// 4. Postgres
	if (!args["sin-postgres"]) {
		const url = args.pg as string;
		assertLocalDatabaseUrl(url);
		if (apply) {
			const pgDump = findPgDump(args["pg-dump"]);
			if (!pgDump)
				throw new Error(
					"No encontré pg_dump para el respaldo (pasalo con --pg-dump).",
				);
			const out = join(backups, "postgres.dump");
			const dump = Bun.spawnSync([pgDump, "-Fc", "-f", out, url], {
				stderr: "pipe",
			});
			if (dump.exitCode !== 0)
				throw new Error(`pg_dump falló: ${dump.stderr.toString()}`);
			log(`postgres: respaldo en ${out}`);
		}
		const r = await migratePostgres(url, readBaseline(PG_MIGRATIONS), apply);
		if (r.differences.length > 0) {
			log("postgres: NO coincide con la base nueva, se deja como estaba:");
			for (const d of r.differences) log(`  ${d}`);
		} else {
			log(
				`postgres: ${describe(apply, r.pending, [
					r.renamedColumn && "paradev_access -> dolphin_access",
					r.renamedEnum && "task_tracker superset -> dolphin",
				])}`,
			);
		}
	}
	// 5. workspaces that lived in the moved folders
	const movedFolders: [string, string][] = [
		[join(ROOT, "paradev-dev-data"), join(ROOT, "dolphin-dev-data")],
		[join(homedir(), ".paradev"), join(homedir(), ".dolphin")],
	];
	const pairs = movedFolders.flatMap(([a, b]) => pathPairs(a, b));
	for (const [i, file] of movedFolders
		.flatMap(([, to]) => hostDatabases(to))
		.entries()) {
		const db = new Database(file);
		try {
			const rows = rewritePaths(db, pairs, false);
			if (rows > 0) {
				if (apply)
					db.run(
						`VACUUM INTO '${join(backups, `host-${i}.db`).replaceAll("'", "''")}'`,
					);
				rewritePaths(db, pairs, apply);
				log(
					`${file}: ${apply ? "hecho" : "haría"}: rutas viejas en ${rows} fila(s)`,
				);
			}
			if (file.endsWith("host.db"))
				for (const fix of fixWorktrees(db, apply, pairs))
					log(
						`espacio: ${apply ? "hecho" : "haría"}: ${fix.action} ${fix.path}`,
					);
		} finally {
			db.close();
		}
	}
	const transcripts = planTranscriptMoves(
		join(homedir(), ".claude", "projects"),
		movedFolders,
	);
	for (const m of transcripts) log(`transcripción: ${m.from} -> ${m.to}`);
	if (apply) moveAll(transcripts);

	if (apply) log(`respaldos en ${backups}`);
}

if (import.meta.main) {
	main().then(
		() => process.exit(0),
		(error) => {
			console.error(`[mudanza] ${(error as Error).message}`);
			process.exit(1);
		},
	);
}
