import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { resolveProjectConfigDirName } from "./dir";

let root: string;

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), "project-config-dir-"));
});

afterEach(() => {
	rmSync(root, { recursive: true, force: true });
});

function write(path: string) {
	mkdirSync(dirname(join(root, path)), { recursive: true });
	writeFileSync(join(root, path), "");
}

describe("resolveProjectConfigDirName", () => {
	it("uses .dolphin for a repo with no config", () => {
		expect(resolveProjectConfigDirName(root)).toBe(".dolphin");
	});

	it("keeps using .dolphin while it holds the config", () => {
		write(".dolphin/config.toml");

		expect(resolveProjectConfigDirName(root)).toBe(".dolphin");
	});

	it("ignores a .dolphin folder that holds only dolphinagent's files", () => {
		write(".dolphin/settings.json");
		write(".dolphin/prompts/review.md");
		write(".dolphin/setup.sh");

		expect(resolveProjectConfigDirName(root)).toBe(".dolphin");
	});

	it("keeps .dolphin when .dolphin holds only extra files", () => {
		write(".dolphin/ports.json");
		write(".dolphin/config.local.toml");
		write(".dolphin/config.toml");

		expect(resolveProjectConfigDirName(root)).toBe(".dolphin");
	});

	it("uses .dolphin for a repo configured only by scripts", () => {
		write(".dolphin/start.sh");

		expect(resolveProjectConfigDirName(root)).toBe(".dolphin");
	});

	it("prefers .dolphin once it holds config", () => {
		write(".dolphin/config.toml");
		write(".dolphin/config.json");

		expect(resolveProjectConfigDirName(root)).toBe(".dolphin");
	});
});
