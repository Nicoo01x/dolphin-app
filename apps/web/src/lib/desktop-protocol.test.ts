import { describe, expect, test } from "bun:test";

import {
	desktopCheckoutCancelUrl,
	desktopCheckoutReturnUrl,
	isDesktopProtocol,
} from "./desktop-protocol";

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

describe("desktopCheckoutReturnUrl", () => {
	test("links back to the desktop's billing page with the org and plan", () => {
		expect(
			desktopCheckoutReturnUrl({
				protocol: "dolphin",
				organizationId: "org-1",
				planId: "team_monthly",
			}),
		).toBe(
			"dolphin://settings/billing?checkout=success&organization=org-1&plan=team_monthly",
		);
		expect(desktopCheckoutReturnUrl({ protocol: "dolphin-my-worktree" })).toBe(
			"dolphin-my-worktree://settings/billing?checkout=success",
		);
	});

	test("encodes values so they cannot add parameters", () => {
		expect(
			desktopCheckoutReturnUrl({
				protocol: "dolphin",
				organizationId: "a&checkout=x",
			}),
		).toBe(
			"dolphin://settings/billing?checkout=success&organization=a%26checkout%3Dx",
		);
	});

	test("returns nothing for a missing or foreign scheme", () => {
		expect(desktopCheckoutReturnUrl({})).toBeNull();
		expect(desktopCheckoutReturnUrl({ protocol: "https" })).toBeNull();
		expect(desktopCheckoutReturnUrl({ protocol: "javascript" })).toBeNull();
	});
});

describe("desktopCheckoutCancelUrl", () => {
	test("links back to the desktop's billing page", () => {
		expect(desktopCheckoutCancelUrl("dolphin")).toBe(
			"dolphin://settings/billing",
		);
	});

	test("returns nothing for a missing or foreign scheme", () => {
		expect(desktopCheckoutCancelUrl(undefined)).toBeNull();
		expect(desktopCheckoutCancelUrl("https")).toBeNull();
	});
});
