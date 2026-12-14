import { describe, expect, test } from "bun:test";
import { oauthResource } from "./oauth-resource";

describe("oauthResource", () => {
	test("sends the canonical API for both production API hosts", () => {
		expect(oauthResource("https://api.odolphin.tech")).toBe(
			"https://api.odolphin.tech",
		);
		expect(oauthResource("https://api.odolphin.tech")).toBe(
			"https://api.odolphin.tech",
		);
	});

	test("keeps any other API URL", () => {
		expect(oauthResource("http://localhost:3001")).toBe(
			"http://localhost:3001",
		);
		expect(oauthResource("https://api.stage.odolphin.tech")).toBe(
			"https://api.stage.odolphin.tech",
		);
	});
});
