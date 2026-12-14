import { describe, expect, test } from "bun:test";
import {
	deepLinkToRoute,
	findDeepLinkInArgv,
	isDeepLinkUrl,
} from "./deep-link";

describe("isDeepLinkUrl", () => {
	test("accepts dolphin:// and dolphin://", () => {
		expect(isDeepLinkUrl("dolphin://tasks/a")).toBe(true);
		expect(isDeepLinkUrl("dolphin://tasks/a")).toBe(true);
		expect(isDeepLinkUrl("DOLPHIN://tasks/a")).toBe(true);
	});

	test("rejects other schemes and look-alike prefixes", () => {
		expect(isDeepLinkUrl("https://odolphin.tech")).toBe(false);
		expect(isDeepLinkUrl("dolphinx://tasks/a")).toBe(false);
		expect(isDeepLinkUrl("C:\\Program Files\\Dolphin")).toBe(false);
		expect(isDeepLinkUrl("dolphin-other://tasks/a", ["dolphin"])).toBe(false);
	});
});

describe("findDeepLinkInArgv", () => {
	test("finds a link of either scheme among other args", () => {
		const exec = ["/usr/bin/dolphin", "--no-sandbox"];
		expect(findDeepLinkInArgv([...exec, "dolphin://tasks/a"])).toBe(
			"dolphin://tasks/a",
		);
		expect(findDeepLinkInArgv([...exec, "dolphin://tasks/a"])).toBe(
			"dolphin://tasks/a",
		);
		expect(findDeepLinkInArgv([...exec, "--new-window"])).toBeUndefined();
	});
});

describe("deepLinkToRoute", () => {
	test("maps the link path to a route for both schemes", () => {
		expect(deepLinkToRoute("dolphin://tasks/my-slug")).toBe("/tasks/my-slug");
		expect(deepLinkToRoute("dolphin://tasks/my-slug?x=1")).toBe(
			"/tasks/my-slug?x=1",
		);
	});

	test("rewrites the old v2-workspace route for both schemes", () => {
		expect(deepLinkToRoute("dolphin://v2-workspace/abc")).toBe(
			"/workspace/abc",
		);
		expect(deepLinkToRoute("dolphin://v2-workspaces")).toBe("/workspaces");
		expect(deepLinkToRoute("dolphin://v2-workspacex/abc")).toBe(
			"/v2-workspacex/abc",
		);
	});
});
