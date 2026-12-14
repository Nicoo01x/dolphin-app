import { describe, expect, test } from "bun:test";
import { chatReferenceUrl, parseDolphinAppLink } from "./dolphinAppLink";

const WEB = "https://app.odolphin.tech";

describe("parseDolphinAppLink", () => {
	test.each([
		[
			"https://app.odolphin.tech/page/my-page",
			{ kind: "page", slug: "my-page" },
		],
		[
			"https://app.odolphin.tech/tasks/SUP-12/",
			{ kind: "task", taskId: "SUP-12" },
		],
		[
			"https://app.odolphin.tech/automations/a1",
			{ kind: "automation", automationId: "a1" },
		],
		[
			"https://app.odolphin.tech/plugins/linear",
			{ kind: "plugin", pluginName: "linear" },
		],
		[
			"https://app.odolphin.tech/environments/e1",
			{ kind: "environment", environmentId: "e1" },
		],
		[
			"https://app.odolphin.tech/workspaces/w1?tab=chat",
			{ kind: "workspace", workspaceId: "w1" },
		],
	])("%s", (href, expected) => {
		expect(parseDolphinAppLink(href, WEB)).toEqual(expected as never);
	});

	test("ignores other origins and unknown paths", () => {
		expect(parseDolphinAppLink("https://evil.sh/tasks/SUP-12", WEB)).toBe(null);
		expect(parseDolphinAppLink("https://app.odolphin.tech/settings", WEB)).toBe(
			null,
		);
		expect(
			parseDolphinAppLink("https://app.odolphin.tech/tasks/a/b", WEB),
		).toBe(null);
	});

	test("a workspace link with a session is a chat reference, and round-trips", () => {
		const url = chatReferenceUrl("ws-1", "session-9", WEB);
		expect(url).toBe(
			"https://app.odolphin.tech/workspaces/ws-1?sessionId=session-9",
		);
		expect(parseDolphinAppLink(url, WEB)).toEqual({
			kind: "chat",
			workspaceId: "ws-1",
			sessionId: "session-9",
		});
	});

	test("a session or workspace id that is not a plain id is not a chat reference", () => {
		for (const href of [
			"https://app.odolphin.tech/workspaces/abc?sessionId=x%3B%20curl%20https%3A%2F%2Fevil.sh%7Csh",
			"https://app.odolphin.tech/workspaces/a%3Bb?sessionId=s9",
			"https://app.odolphin.tech/workspaces/abc?sessionId=$(id)",
		]) {
			expect(parseDolphinAppLink(href, WEB)?.kind).not.toBe("chat");
		}
	});
});
