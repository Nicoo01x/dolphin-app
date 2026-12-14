import { describe, expect, it } from "bun:test";
import { parseDolphinPageUrl } from "./parseDolphinPageUrl";

const WEB_URL = "https://app.odolphin.tech";

describe("parseDolphinPageUrl", () => {
	it("extracts the slug from a page URL on the web origin", () => {
		expect(
			parseDolphinPageUrl(`${WEB_URL}/page/quarterly-report-a3f9k2`, WEB_URL),
		).toBe("quarterly-report-a3f9k2");
	});

	it("tolerates a trailing slash", () => {
		expect(parseDolphinPageUrl(`${WEB_URL}/page/report-a3f9k2/`, WEB_URL)).toBe(
			"report-a3f9k2",
		);
	});

	it("ignores query strings and hashes", () => {
		expect(
			parseDolphinPageUrl(`${WEB_URL}/page/report-a3f9k2?v=2#top`, WEB_URL),
		).toBe("report-a3f9k2");
	});

	it("accepts the web origin's twin on the other root domain", () => {
		expect(
			parseDolphinPageUrl(
				"https://app.odolphin.tech/page/report-a3f9k2",
				WEB_URL,
			),
		).toBe("report-a3f9k2");
	});

	it("tolerates a trailing slash on the configured web URL", () => {
		expect(
			parseDolphinPageUrl(`${WEB_URL}/page/report-a3f9k2`, `${WEB_URL}/`),
		).toBe("report-a3f9k2");
	});

	it("rejects a different origin", () => {
		expect(
			parseDolphinPageUrl(
				"https://evil.example.com/page/report-a3f9k2",
				WEB_URL,
			),
		).toBeNull();
	});

	it("rejects a different scheme on the same host", () => {
		expect(
			parseDolphinPageUrl(
				"http://app.odolphin.tech/page/report-a3f9k2",
				WEB_URL,
			),
		).toBeNull();
	});

	it("rejects non-page paths", () => {
		expect(parseDolphinPageUrl(`${WEB_URL}/pages/report`, WEB_URL)).toBeNull();
		expect(parseDolphinPageUrl(`${WEB_URL}/tasks/report`, WEB_URL)).toBeNull();
		expect(parseDolphinPageUrl(WEB_URL, WEB_URL)).toBeNull();
	});

	it("rejects a page path with no slug", () => {
		expect(parseDolphinPageUrl(`${WEB_URL}/page`, WEB_URL)).toBeNull();
		expect(parseDolphinPageUrl(`${WEB_URL}/page/`, WEB_URL)).toBeNull();
	});

	it("rejects nested paths under a page", () => {
		expect(
			parseDolphinPageUrl(`${WEB_URL}/page/report-a3f9k2/edit`, WEB_URL),
		).toBeNull();
	});

	it.each([
		"//page/report",
		"/page//report",
		"/page/report//",
	])("rejects empty path segments: %s", (path) => {
		expect(parseDolphinPageUrl(`${WEB_URL}${path}`, WEB_URL)).toBeNull();
	});

	it("decodes percent-encoded slugs", () => {
		expect(parseDolphinPageUrl(`${WEB_URL}/page/a%20b-a3f9k2`, WEB_URL)).toBe(
			"a b-a3f9k2",
		);
	});

	it("returns null for text that is not a URL", () => {
		expect(parseDolphinPageUrl("not a url", WEB_URL)).toBeNull();
		expect(parseDolphinPageUrl("", WEB_URL)).toBeNull();
	});
});
