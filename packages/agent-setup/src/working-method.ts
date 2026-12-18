import fs from "node:fs";
import path from "node:path";
import { resolveAmbientCodexHome } from "./ambient-config-dirs";
import { resolveAppHomeDir, resolveUserHomeDir } from "./paths";
import { writeFileIfChanged } from "./write-file-if-changed";

/**
 * Dolphin's working method: a short set of instructions every coding agent on
 * the machine reads from its global instructions file. Inspired by the
 * Organic Driven Development workflow of gentle-shell (MIT, see
 * THIRD_PARTY_NOTICES.md); the wording here is Dolphin's own.
 *
 * It lives in a block between two markers, so turning it off removes exactly
 * what Dolphin wrote and leaves the rest of the user's file byte for byte.
 */
export const WORKING_METHOD_START = "<!-- dolphin:working-method:start -->";
export const WORKING_METHOD_END = "<!-- dolphin:working-method:end -->";

export const WORKING_METHOD_TEXT = `## How to work (Dolphin working method)

Answer in the language the user writes in.

1. **Read-only until asked.** Questions, reviews and proposals change nothing. Edit files only when the user asks for a change.
2. **Explore before changing.** Read the code and the request first, in proportion to the task. Do not guess at code you have not opened.
3. **Ask only real decisions.** Settle what the code, the request or a sensible default can settle. Ask one focused question when a choice is genuinely the user's.
4. **Size by risk, not by file count.** Small work is work you understand, with contained risk, that someone could finish from the request and \`git diff\` alone: do it directly, with no plan document and no subagents. Large work is work that could not be resumed that way (several sessions, external waits, requirements too long to keep in mind).
5. **Track large work in one feature document.** Before the first edit of large work, write \`odd/tasks/<feature>.md\` with the user's request quoted verbatim, the scope, a checklist with acceptance criteria, and the next step. Tell the user in one line. Keep it current; it is how the work survives an interruption.
6. **Delegate for a named reason, never for size.** Send one read-only explorer when understanding needs more than a few lookups; parallel workers only for independent units that edit different files; an independent verifier when a change touches something high-risk (data migrations, auth, money, deletion). Otherwise work inline. When you delegate, point at the feature document instead of paraphrasing the request.
7. **Pick the model for the role.** If the environment sets \`DOLPHIN_EXPLORE_MODEL\` or \`DOLPHIN_VERIFY_MODEL\`, use that model for exploring or verifying subagents.
8. **Close with evidence.** End by stating what you verified and how (the command and its result), what failed or is still pending, and the next step. Never call untested work done.`;

export function workingMethodBlock(): string {
	return `${WORKING_METHOD_START}\n${WORKING_METHOD_TEXT}\n${WORKING_METHOD_END}`;
}

/**
 * Puts the block into `content` (replacing an older copy in place) or takes it
 * out when `block` is null. A file whose markers are missing their pair is
 * left alone: guessing where a damaged block ends could eat the user's text.
 */
export function withWorkingMethodBlock(
	content: string,
	block: string | null,
): string {
	const start = content.indexOf(WORKING_METHOD_START);
	const end = content.indexOf(WORKING_METHOD_END);
	const hasStart = start !== -1;
	const hasEnd = end !== -1;
	if (hasStart !== hasEnd || (hasStart && end < start)) return content;

	if (hasStart) {
		const before = content.slice(0, start);
		const after = content.slice(end + WORKING_METHOD_END.length);
		if (block !== null) return `${before}${block}${after}`;
		const head = before.trimEnd();
		const tail = after.trim() ? after.replace(/^\s*/, "") : "";
		const rest = head && tail ? `${head}\n\n${tail}` : head || tail;
		return rest ? `${rest.trimEnd()}\n` : "";
	}
	if (block === null) return content;
	if (!content.trim()) return `${block}\n`;
	return `${content.replace(/\n*$/, "")}\n\n${block}\n`;
}

/** The global instructions file of every agent that reads one. */
export function workingMethodTargets(
	homeDir: string = resolveUserHomeDir(),
	env: NodeJS.ProcessEnv = process.env,
): string[] {
	return [
		path.join(homeDir, ".claude", "CLAUDE.md"),
		path.join(resolveAmbientCodexHome(homeDir, env), "AGENTS.md"),
		path.join(homeDir, ".gemini", "GEMINI.md"),
	];
}

/**
 * The instructions files of a launch whose account keeps its own config
 * folder (`CLAUDE_CONFIG_DIR`, `CODEX_HOME`): the global targets never see it.
 */
export function workingMethodTargetsForEnv(
	env: Record<string, string | undefined>,
): string[] {
	const claudeDir = env.CLAUDE_CONFIG_DIR?.trim();
	const codexHome = env.CODEX_HOME?.trim();
	return [
		...(claudeDir ? [path.join(claudeDir, "CLAUDE.md")] : []),
		...(codexHome ? [path.join(codexHome, "AGENTS.md")] : []),
	];
}

/** Brings a launch's own account folders in line with the shared setting. */
export function syncWorkingMethodForEnv(
	env: Record<string, string | undefined>,
): void {
	const targets = workingMethodTargetsForEnv(env);
	if (targets.length > 0) {
		applyWorkingMethod(readSharedWorkingMethodEnabled(), targets);
	}
}

function readOrEmpty(filePath: string): string {
	try {
		return fs.readFileSync(filePath, "utf-8");
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code === "ENOENT") return "";
		throw error;
	}
}

/**
 * Writes or removes the block in every target. An agent whose config folder
 * does not exist is not installed, so the block is not planted there. A file
 * left empty by removing the block is deleted, since only Dolphin made it.
 */
export function applyWorkingMethod(
	enabled: boolean,
	targets: readonly string[] = workingMethodTargets(),
): void {
	const block = enabled ? workingMethodBlock() : null;
	for (const target of targets) {
		try {
			if (!fs.existsSync(path.dirname(target))) continue;
			const current = readOrEmpty(target);
			const next = withWorkingMethodBlock(current, block);
			if (next === current) continue;
			if (!next && current.includes(WORKING_METHOD_START)) {
				fs.rmSync(target, { force: true });
				continue;
			}
			writeFileIfChanged(target, next, 0o644);
		} catch (error) {
			console.warn(`[agent-setup] working method for ${target} failed:`, error);
		}
	}
}

export const WORKING_METHOD_STATE_FILE = "working-method.json";

function stateFilePath(): string {
	return path.join(resolveAppHomeDir(), WORKING_METHOD_STATE_FILE);
}

/**
 * Machine-shared mirror of the user's choice, so a headless host that
 * provisions agents at boot applies the same setting as the desktop. Off when
 * missing or unreadable; `DOLPHIN_WORKING_METHOD=1` turns it on for hosts
 * whose machine never runs the desktop. A choice saved in the file wins over
 * the variable, so the switch in Settings can always turn it off.
 */
export function readSharedWorkingMethodEnabled(
	env: NodeJS.ProcessEnv = process.env,
): boolean {
	try {
		const raw: unknown = JSON.parse(fs.readFileSync(stateFilePath(), "utf-8"));
		const saved = (raw as { enabled?: unknown })?.enabled;
		if (typeof saved === "boolean") return saved;
	} catch {
		// No saved choice yet: fall through to the variable.
	}
	return env.DOLPHIN_WORKING_METHOD === "1";
}

/** Throws when the choice cannot be saved, so the switch can say so. */
export function writeSharedWorkingMethodEnabled(enabled: boolean): void {
	fs.mkdirSync(resolveAppHomeDir(), { recursive: true });
	writeFileIfChanged(
		stateFilePath(),
		`${JSON.stringify({ enabled }, null, "\t")}\n`,
		0o644,
	);
}
