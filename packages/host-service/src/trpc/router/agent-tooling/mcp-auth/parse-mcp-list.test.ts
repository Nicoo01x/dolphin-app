import { describe, expect, it } from "bun:test";
import { parseMcpAuthList } from "./parse-mcp-list";

const OUTPUT = [
	"Checking MCP server health…",
	"",
	"claude.ai Supabase: https://mcp.supabase.com/mcp - ! Needs authentication",
	"plugin:hostinger:hostinger: https://mcp.hostinger.com (HTTP) - ! Needs authentication",
	"memoria: https://memoria.example/mcp (HTTP) - ✔ Connected",
	"playwright: npx -y @playwright/mcp@latest - - Not checked (folder not trusted; run `claude` here)",
	"broken: node server.js - ✗ Failed to connect",
].join("\n");

describe("parseMcpAuthList", () => {
	it("keeps only the servers that need authentication, with whole names", () => {
		expect(parseMcpAuthList(OUTPUT)).toEqual([
			{ name: "claude.ai Supabase", target: "https://mcp.supabase.com/mcp" },
			{
				name: "plugin:hostinger:hostinger",
				target: "https://mcp.hostinger.com",
			},
		]);
	});

	it("reads Windows line endings and returns nothing for an empty list", () => {
		expect(
			parseMcpAuthList(
				"a b: https://x.example/mcp - ! Needs authentication\r\n",
			),
		).toEqual([{ name: "a b", target: "https://x.example/mcp" }]);
		expect(parseMcpAuthList("No MCP servers configured.")).toEqual([]);
	});

	it("does not treat a dash inside the target as the status", () => {
		expect(
			parseMcpAuthList("x: https://a.example/mcp - b - ! Needs authentication"),
		).toEqual([{ name: "x", target: "https://a.example/mcp - b" }]);
	});
});
