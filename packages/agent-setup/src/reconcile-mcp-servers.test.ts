import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { syncManagedMcpServers } from "./managed-mcp-servers";
import { reconcileMcpServers } from "./reconcile-mcp-servers";

let home: string;
let dolphinHome: string;

const LINEAR = {
	type: "http" as const,
	url: "https://api.odolphin.tech/mcp/plugins/dolphin/linear",
};
const NOTION = {
	type: "http" as const,
	url: "https://api.odolphin.tech/mcp/plugins/dolphin/notion",
};

function claudeServers(): string[] {
	const file = path.join(home, ".claude.json");
	if (!fs.existsSync(file)) return [];
	return Object.keys(
		JSON.parse(fs.readFileSync(file, "utf-8")).mcpServers ?? {},
	);
}

function dolphinAgentServers(): string[] {
	const file = path.join(home, ".dolphin", "agent", "mcp.json");
	if (!fs.existsSync(file)) return [];
	return Object.keys(
		JSON.parse(fs.readFileSync(file, "utf-8")).mcpServers ?? {},
	);
}

function codexServers(): string[] {
	const file = path.join(home, ".codex", "config.toml");
	if (!fs.existsSync(file)) return [];
	return [
		...fs.readFileSync(file, "utf-8").matchAll(/\[mcp_servers\.([^\]]+)\]/g),
	].map((match) => match[1] as string);
}

beforeEach(() => {
	home = fs.mkdtempSync(path.join(os.tmpdir(), "reconcile-home-"));
	dolphinHome = fs.mkdtempSync(path.join(os.tmpdir(), "reconcile-dolphin-"));
});

afterEach(() => {
	for (const dir of [home, dolphinHome]) {
		fs.rmSync(dir, { recursive: true, force: true });
	}
});

describe("reconcileMcpServers", () => {
	const opts = () => ({ homeDir: home, dolphinHomeDir: dolphinHome });

	test("writes the desired entries when they are missing", () => {
		reconcileMcpServers({ linear: LINEAR }, opts());
		expect(claudeServers()).toEqual(["linear"]);
		expect(codexServers()).toEqual(["linear"]);
	});

	test("repairs dolphinagent's config when the other agents are already configured", () => {
		reconcileMcpServers({ linear: LINEAR }, opts());
		fs.unlinkSync(path.join(home, ".dolphin", "agent", "mcp.json"));
		const reports = reconcileMcpServers({ linear: LINEAR }, opts());
		expect(reports.find((report) => report.agent === "dolphinagent")).toEqual({
			agent: "dolphinagent",
			stale: ["linear"],
			wrote: true,
		});
		expect(dolphinAgentServers()).toEqual(["linear"]);
	});

	test("does nothing when the config already agrees", () => {
		reconcileMcpServers({ linear: LINEAR }, opts());
		const reports = reconcileMcpServers({ linear: LINEAR }, opts());
		expect(reports.every((report) => !report.wrote)).toBe(true);
		expect(reports.map((report) => report.agent)).toContain("dolphinagent");
	});

	test("does not report a matching dolphinagent user alias as stale", () => {
		const file = path.join(home, ".dolphin", "agent", "mcp.json");
		fs.mkdirSync(path.dirname(file), { recursive: true });
		const config = JSON.stringify({ mcpServers: { customLinear: LINEAR } });
		fs.writeFileSync(file, config);

		const reports = reconcileMcpServers({ linear: LINEAR }, opts());
		expect(reports.find((report) => report.agent === "dolphinagent")).toEqual({
			agent: "dolphinagent",
			stale: [],
			wrote: false,
		});
		expect(
			reconcileMcpServers({ linear: LINEAR }, opts()).every(
				(report) => !report.wrote,
			),
		).toBe(true);
		expect(fs.readFileSync(file, "utf-8")).toBe(config);
	});

	test("reaps an entry the desired set no longer names", () => {
		reconcileMcpServers({ linear: LINEAR, notion: NOTION }, opts());
		expect(claudeServers().sort()).toEqual(["linear", "notion"]);

		reconcileMcpServers({ linear: LINEAR }, opts());
		expect(claudeServers()).toEqual(["linear"]);
		expect(codexServers()).toEqual(["linear"]);
	});

	test("an empty desired set reaps every managed entry", () => {
		reconcileMcpServers({ linear: LINEAR, notion: NOTION }, opts());
		reconcileMcpServers({}, opts());
		expect(claudeServers()).toEqual([]);
		expect(codexServers()).toEqual([]);
		expect(dolphinAgentServers()).toEqual([]);
	});

	test("compares normalized stdio entries instead of rewriting every session", () => {
		const desired = { local: { command: "local-mcp" } };
		reconcileMcpServers(desired, opts());
		expect(
			reconcileMcpServers(desired, opts()).every((report) => !report.wrote),
		).toBe(true);
	});

	test("leaves a server the user configured themselves", () => {
		reconcileMcpServers({ linear: LINEAR }, opts());
		const file = path.join(home, ".claude.json");
		const root = JSON.parse(fs.readFileSync(file, "utf-8"));
		root.mcpServers.mine = { type: "http", url: "https://example.invalid" };
		fs.writeFileSync(file, JSON.stringify(root));

		reconcileMcpServers({}, opts());
		expect(claudeServers()).toEqual(["mine"]);
	});
});

describe("syncManagedMcpServers", () => {
	test("is the writer reconcile defers to", () => {
		syncManagedMcpServers(
			{ linear: LINEAR },
			{ homeDir: home, dolphinHomeDir: dolphinHome },
		);
		expect(claudeServers()).toEqual(["linear"]);
	});
});

test("reconcile reads the config dirs the sync writes to", () => {
	const codexHome = path.join(home, "work", "codex");
	const claudeDir = path.join(home, "work", "claude");
	const options = {
		homeDir: home,
		dolphinHomeDir: dolphinHome,
		env: { CODEX_HOME: codexHome, CLAUDE_CONFIG_DIR: claudeDir },
	};
	syncManagedMcpServers({ linear: LINEAR }, options);
	const reports = reconcileMcpServers({ linear: LINEAR }, options);
	expect(reports.filter((report) => report.stale.length > 0)).toEqual([]);
	expect(fs.existsSync(path.join(home, ".codex", "config.toml"))).toBe(false);
	expect(fs.existsSync(path.join(home, ".claude.json"))).toBe(false);
});
