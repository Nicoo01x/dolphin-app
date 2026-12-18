import { afterEach, describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
	applyWorkingMethod,
	WORKING_METHOD_END,
	WORKING_METHOD_START,
	withWorkingMethodBlock,
	workingMethodBlock,
	workingMethodTargets,
	workingMethodTargetsForEnv,
} from "./working-method";

const block = workingMethodBlock();
const homes: string[] = [];

function tempHome(): string {
	const home = fs.mkdtempSync(path.join(os.tmpdir(), "working-method-"));
	homes.push(home);
	return home;
}

afterEach(() => {
	for (const home of homes.splice(0)) {
		fs.rmSync(home, { recursive: true, force: true });
	}
});

describe("withWorkingMethodBlock", () => {
	test("appends after the user's text and removes it back to the same text", () => {
		const mine = "# My rules\n\nUse tabs.\n";
		const added = withWorkingMethodBlock(mine, block);
		expect(added).toBe(`# My rules\n\nUse tabs.\n\n${block}\n`);
		expect(withWorkingMethodBlock(added, null)).toBe(mine);
	});

	test("replaces an older copy in place, keeping text on both sides", () => {
		const old = `before\n\n${WORKING_METHOD_START}\nold text\n${WORKING_METHOD_END}\n\nafter\n`;
		const updated = withWorkingMethodBlock(old, block);
		expect(updated).toBe(`before\n\n${block}\n\nafter\n`);
		expect(withWorkingMethodBlock(updated, null)).toBe("before\n\nafter\n");
	});

	test("is idempotent", () => {
		const once = withWorkingMethodBlock("x\n", block);
		expect(withWorkingMethodBlock(once, block)).toBe(once);
	});

	test("leaves a damaged block alone", () => {
		const damaged = `keep\n${WORKING_METHOD_START}\nno end marker\n`;
		expect(withWorkingMethodBlock(damaged, null)).toBe(damaged);
		expect(withWorkingMethodBlock(damaged, block)).toBe(damaged);
	});

	test("a file that only held the block ends empty", () => {
		expect(withWorkingMethodBlock(`${block}\n`, null)).toBe("");
	});
});

describe("applyWorkingMethod", () => {
	test("writes into installed agents only and removes cleanly", () => {
		const home = tempHome();
		fs.mkdirSync(path.join(home, ".claude"));
		fs.mkdirSync(path.join(home, ".codex"));
		const claudeMd = path.join(home, ".claude", "CLAUDE.md");
		fs.writeFileSync(claudeMd, "# Mine\n");
		const targets = workingMethodTargets(home, {});

		applyWorkingMethod(true, targets);
		expect(fs.readFileSync(claudeMd, "utf-8")).toContain(WORKING_METHOD_START);
		const agentsMd = path.join(home, ".codex", "AGENTS.md");
		expect(fs.readFileSync(agentsMd, "utf-8")).toBe(`${block}\n`);
		// Gemini is not installed: no folder is created for it.
		expect(fs.existsSync(path.join(home, ".gemini"))).toBe(false);

		applyWorkingMethod(false, targets);
		expect(fs.readFileSync(claudeMd, "utf-8")).toBe("# Mine\n");
		// Dolphin made AGENTS.md, so it goes away with the block.
		expect(fs.existsSync(agentsMd)).toBe(false);
	});

	test("covers an account's own config folders", () => {
		expect(
			workingMethodTargetsForEnv({
				CLAUDE_CONFIG_DIR: "/acct/claude",
				CODEX_HOME: " ",
			}),
		).toEqual([path.join("/acct/claude", "CLAUDE.md")]);
		expect(workingMethodTargetsForEnv({})).toEqual([]);
	});

	test("honors CODEX_HOME", () => {
		const home = tempHome();
		const codexHome = path.join(home, "elsewhere");
		expect(workingMethodTargets(home, { CODEX_HOME: codexHome })).toContain(
			path.join(codexHome, "AGENTS.md"),
		);
	});
});
