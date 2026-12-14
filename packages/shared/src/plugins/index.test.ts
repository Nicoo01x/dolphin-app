import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { CANONICAL_URLS } from "../app-identity";
import {
	getPluginByName,
	isServerSatisfiedExternally,
	PLUGIN_CATALOG,
} from "./index";
import { FIRST_PARTY_MANIFESTS } from "./manifests.generated";

describe("PLUGIN_CATALOG", () => {
	test("covers every published first-party manifest", () => {
		const missing = Object.keys(FIRST_PARTY_MANIFESTS).filter(
			(name) => !getPluginByName(name),
		);
		expect(missing).toEqual([]);
	});

	test("agrees with each manifest on display name", () => {
		for (const [name, manifest] of Object.entries(FIRST_PARTY_MANIFESTS)) {
			expect(getPluginByName(name)?.interface.displayName).toBe(
				manifest.extensions.dolphin.interface.displayName,
			);
		}
	});

	test("has no duplicate names", () => {
		const names = PLUGIN_CATALOG.map((plugin) => plugin.name);
		expect(names).toEqual([...new Set(names)]);
	});
});

describe("isServerSatisfiedExternally", () => {
	const proxy = "https://api.odolphin.tech/mcp/plugins/dolphin/linear";
	const linear = { type: "http", url: proxy } as const;

	test("a user's Dolphin MCP entry does not satisfy a proxied plugin", () => {
		expect(
			isServerSatisfiedExternally("linear", linear, [
				{ name: "dolphin", url: "https://api.odolphin.tech/mcp" },
			]),
		).toBe(false);
	});

	test("an entry for the same proxy path satisfies it", () => {
		expect(
			isServerSatisfiedExternally("linear", linear, [
				{ name: "my-linear", url: `${proxy}/` },
			]),
		).toBe(true);
	});

	test("an entry pinned to one account satisfies only that account", () => {
		const external = [
			{ name: "my-linear", url: `${proxy}?connection=conn-work` },
		];
		const pinned = (connection: string) =>
			({ type: "http", url: `${proxy}?connection=${connection}` }) as const;
		expect(
			isServerSatisfiedExternally("linear-work", pinned("conn-work"), external),
		).toBe(true);
		expect(
			isServerSatisfiedExternally("linear-side", pinned("conn-side"), external),
		).toBe(false);
	});

	const managed = PLUGIN_CATALOG.find((plugin) => plugin.name === "dolphin")
		?.mcpServers.dolphin;
	if (!managed) throw new Error("the dolphin catalog entry has no server");

	test("the managed Dolphin MCP entry uses the canonical URL", () => {
		expect(managed).toEqual({ type: "http", url: CANONICAL_URLS.MCP });
	});

	test("the dolphin plugin's connection files use the managed entry's URL", () => {
		const read = (file: string) =>
			JSON.parse(
				fs.readFileSync(
					path.resolve(import.meta.dir, "../../../../plugins/dolphin", file),
					"utf8",
				),
			);
		expect(read(".mcp.json")).toEqual({
			mcpServers: { dolphin: { type: "http", url: CANONICAL_URLS.MCP } },
		});
		expect(read("mcp.json")).toEqual({
			$schema: "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json",
			mcpServers: {
				dolphin: { type: "streamable-http", url: CANONICAL_URLS.MCP },
			},
		});
	});

	test("a hand-added api.odolphin.tech server satisfies the managed entry", () => {
		expect(
			isServerSatisfiedExternally("dolphin", managed, [
				{ name: "dolphin-mcp", url: "https://api.odolphin.tech/mcp" },
			]),
		).toBe(true);
	});

	test("a hand-added api.odolphin.tech server satisfies the managed entry", () => {
		expect(
			isServerSatisfiedExternally("dolphin", managed, [
				{ name: "dolphin-mcp", url: "https://api.odolphin.tech/mcp" },
			]),
		).toBe(true);
	});

	test("another host does not satisfy the managed entry", () => {
		expect(
			isServerSatisfiedExternally("dolphin", managed, [
				{ name: "other", url: "https://api.example.com/mcp" },
			]),
		).toBe(false);
	});

	test("a vendor URL still matches by hostname", () => {
		expect(
			isServerSatisfiedExternally(
				"playwright",
				{ type: "http", url: "https://mcp.example.com/mcp" },
				[{ name: "pw", url: "https://mcp.example.com/sse" }],
			),
		).toBe(true);
	});
});
