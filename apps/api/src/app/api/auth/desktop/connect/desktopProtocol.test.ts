import { describe, expect, test } from "bun:test";

import { isDesktopProtocol } from "./desktopProtocol";

describe("isDesktopProtocol", () => {
	test("accepts the schemes the desktop registers", () => {
		expect(isDesktopProtocol("dolphin")).toBe(true);
		expect(isDesktopProtocol("dolphin-dev")).toBe(true);
		expect(isDesktopProtocol("dolphin-my-worktree2")).toBe(true);
		expect(isDesktopProtocol("Dolphin")).toBe(true);
	});

	test("rejects anything that could redirect the token elsewhere", () => {
		expect(isDesktopProtocol("https")).toBe(false);
		expect(isDesktopProtocol("https://attacker.example/?x=")).toBe(false);
		expect(isDesktopProtocol("dolphin://evil")).toBe(false);
		expect(isDesktopProtocol("dolphin-")).toBe(false);
		expect(isDesktopProtocol("dolphins")).toBe(false);
		expect(isDesktopProtocol("javascript")).toBe(false);
		expect(isDesktopProtocol("")).toBe(false);
	});
});
