import { expect, test } from "bun:test";
import {
	mcpProtectedResourceMetadataUrl,
	mcpResourceOrigin,
} from "./oauth-metadata";

const apiUrl = "https://api.odolphin.tech";

function forwardedRequest(host: string): Request {
	return new Request("https://internal.test/mcp", {
		headers: { "x-forwarded-host": host, "x-forwarded-proto": "https" },
	});
}

test("the canonical host keeps its own MCP resource", () => {
	expect(mcpResourceOrigin(new Request(`${apiUrl}/mcp`), apiUrl)).toBe(apiUrl);
});

test("the twin host gets its own MCP resource", () => {
	expect(mcpResourceOrigin(forwardedRequest("api.odolphin.tech"), apiUrl)).toBe(
		"https://api.odolphin.tech",
	);
});

test("an unlisted forwarded host gets the canonical MCP resource", () => {
	expect(mcpResourceOrigin(forwardedRequest("evil.example"), apiUrl)).toBe(
		apiUrl,
	);
});

test("the 401 points at discovery on the request host", () => {
	expect(
		mcpProtectedResourceMetadataUrl(forwardedRequest("api.odolphin.tech")),
	).toBe("https://api.odolphin.tech/.well-known/oauth-protected-resource/mcp");
});
