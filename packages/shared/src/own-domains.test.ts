import { describe, expect, it } from "bun:test";
import { isOwnHost, withOwnDomainTwins } from "./own-domains";

describe("withOwnDomainTwins", () => {
	it("keeps origins, URLs, hosts and CSP sources on the own root domain", () => {
		expect(
			withOwnDomainTwins([
				"https://app.odolphin.tech",
				"https://odolphin.tech/pricing",
				"wss://*.odolphin.tech",
				"api.odolphin.tech",
			]),
		).toEqual([
			"https://app.odolphin.tech",
			"https://odolphin.tech/pricing",
			"wss://*.odolphin.tech",
			"api.odolphin.tech",
		]);
	});

	it("keeps other hosts and drops empty values", () => {
		expect(
			withOwnDomainTwins([
				"http://localhost:3000",
				"https://notodolphin.tech",
				undefined,
				"",
				false,
			]),
		).toEqual(["http://localhost:3000", "https://notodolphin.tech"]);
	});
});

describe("isOwnHost", () => {
	it("matches the root domain and its subdomains only", () => {
		expect(isOwnHost("odolphin.tech")).toBe(true);
		expect(isOwnHost("app.odolphin.tech")).toBe(true);
		expect(isOwnHost("evilodolphin.tech")).toBe(false);
		expect(isOwnHost("odolphin.tech.evil.io")).toBe(false);
	});
});
