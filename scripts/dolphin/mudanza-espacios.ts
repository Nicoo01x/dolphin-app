import type { Database } from "bun:sqlite";
import {
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	renameSync,
	writeFileSync,
} from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";

/** Same rule Claude Code uses to name a project folder after its cwd. */
export function claudeProjectSlug(path: string): string {
	return path.replace(/[^A-Za-z0-9]/g, "-");
}

/**
 * Every spelling of a moved folder that a host database can hold: as is,
 * with forward slashes, escaped inside JSON, and as a Claude Code
 * transcript folder name.
 */
export function pathPairs(from: string, to: string): [string, string][] {
	const pairs: [string, string][] = [
		[from, to],
		[from.replaceAll("\\", "/"), to.replaceAll("\\", "/")],
		[from.replaceAll("\\", "\\\\"), to.replaceAll("\\", "\\\\")],
		[claudeProjectSlug(from), claudeProjectSlug(to)],
	];
	return pairs.filter(
		([a], i) => a.length > 0 && pairs.findIndex(([b]) => b === a) === i,
	);
}

function quote(name: string): string {
	return `"${name.replaceAll('"', '""')}"`;
}

/** Rewrites the old folder paths in every text column. Returns rows changed. */
export function rewritePaths(
	db: Database,
	pairs: [string, string][],
	apply: boolean,
): number {
	let changed = 0;
	const tables = db
		.query(
			"select name from sqlite_master where type = 'table' and name not like 'sqlite_%'",
		)
		.all() as { name: string }[];
	for (const { name } of tables) {
		const columns = (
			db.query(`pragma table_info(${quote(name)})`).all() as {
				name: string;
				type: string;
			}[]
		).filter((c) => c.type === "" || /TEXT|CHAR|CLOB|JSON/i.test(c.type));
		for (const column of columns) {
			const col = quote(column.name);
			const where = pairs.map(() => `instr(${col}, ?) > 0`).join(" or ");
			const olds = pairs.map(([a]) => a);
			const { n } = db
				.query(`select count(*) as n from ${quote(name)} where ${where}`)
				.get(...olds) as { n: number };
			if (n === 0) continue;
			changed += n;
			if (!apply) continue;
			let expr = col;
			const params: string[] = [];
			for (const [a, b] of pairs) {
				expr = `replace(${expr}, ?, ?)`;
				params.push(a, b);
			}
			db.query(`update ${quote(name)} set ${col} = ${expr} where ${where}`).run(
				...params,
				...olds,
			);
		}
	}
	return changed;
}

export interface WorktreeFix {
	path: string;
	action: "registrar" | "reparar";
}

function git(cwd: string, args: string[]) {
	const r = Bun.spawnSync(["git", ...args], { cwd, stderr: "pipe" });
	return { ok: r.exitCode === 0, out: r.stdout.toString().trim() };
}

function sameFile(a: string, b: string): boolean {
	const norm = (p: string) => resolve(p).replaceAll("\\", "/").toLowerCase();
	return norm(a) === norm(b);
}

/**
 * A worktree whose folder moved is pruned by git on the next run, or keeps
 * pointing at the old folder. Registers it again with its branch, or lets
 * `git worktree repair` fix the pointer. Files in the folder stay as they are.
 */
export function fixWorktrees(
	hostDb: Database,
	apply: boolean,
	pairs: [string, string][] = [],
): WorktreeFix[] {
	const fixes: WorktreeFix[] = [];
	const rows = hostDb
		.query(
			"select w.worktree_path as path, w.branch, w.head_sha as sha, p.repo_path as repo from workspaces w join projects p on p.id = w.project_id",
		)
		.all() as {
		path: string;
		branch: string;
		sha: string | null;
		repo: string;
	}[];
	for (const found of rows) {
		const row = {
			...found,
			path: pairs.reduce((p, [a, b]) => p.replaceAll(a, b), found.path),
		};
		const dotGit = join(row.path, ".git");
		if (!existsSync(dotGit) || !existsSync(row.repo)) continue;
		const match = /^gitdir:\s*(.+)$/m.exec(readFileSync(dotGit, "utf8"));
		if (!match?.[1]) continue;
		const admin = isAbsolute(match[1].trim())
			? match[1].trim()
			: resolve(row.path, match[1].trim());
		if (!existsSync(admin)) {
			fixes.push({ path: row.path, action: "registrar" });
			if (!apply) continue;
			mkdirSync(admin, { recursive: true });
			writeFileSync(join(admin, "gitdir"), `${dotGit.replaceAll("\\", "/")}\n`);
			writeFileSync(join(admin, "commondir"), "../..\n");
			const hasBranch = git(row.repo, [
				"rev-parse",
				"--verify",
				"--quiet",
				`refs/heads/${row.branch}`,
			]).ok;
			const head = hasBranch
				? `ref: refs/heads/${row.branch}`
				: (row.sha ?? git(row.repo, ["rev-parse", "HEAD"]).out);
			writeFileSync(join(admin, "HEAD"), `${head}\n`);
			git(row.path, ["reset", "--quiet"]);
			continue;
		}
		const pointer = readFileSync(join(admin, "gitdir"), "utf8").trim();
		if (!sameFile(pointer, dotGit)) {
			fixes.push({ path: row.path, action: "reparar" });
			if (apply) git(row.repo, ["worktree", "repair", row.path]);
		}
	}
	return fixes;
}

/** The host databases under a data folder: `<dir>/host/<id>/{host,chat}.db`. */
export function hostDatabases(dataDir: string): string[] {
	const hosts = join(dataDir, "host");
	if (!existsSync(hosts)) return [];
	return readdirSync(hosts).flatMap((id) =>
		["host.db", "chat.db"]
			.map((f) => join(hosts, id, f))
			.filter((p) => existsSync(p)),
	);
}

/** Renames Claude Code transcript folders named after a moved folder. */
export function planTranscriptMoves(
	claudeProjects: string,
	folders: [string, string][],
): { from: string; to: string }[] {
	if (!existsSync(claudeProjects)) return [];
	const slugs = folders.map(
		([a, b]) => [claudeProjectSlug(a), claudeProjectSlug(b)] as const,
	);
	const moves: { from: string; to: string }[] = [];
	for (const name of readdirSync(claudeProjects)) {
		const pair = slugs.find(([a]) => name.startsWith(a));
		if (!pair) continue;
		const to = join(claudeProjects, pair[1] + name.slice(pair[0].length));
		if (!existsSync(to)) moves.push({ from: join(claudeProjects, name), to });
	}
	return moves;
}

export function moveAll(moves: { from: string; to: string }[]): void {
	for (const m of moves) {
		mkdirSync(dirname(m.to), { recursive: true });
		renameSync(m.from, m.to);
	}
}
