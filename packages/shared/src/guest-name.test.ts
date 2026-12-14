import { describe, expect, test } from "bun:test";
import { GUEST_NAME_MAX_LENGTH, parseGuestName } from "./guest-name";

describe("parseGuestName", () => {
	test("trims and collapses whitespace", () => {
		expect(parseGuestName("  Ada \n Lovelace ")).toEqual({
			ok: true,
			name: "Ada Lovelace",
		});
	});

	test("refuses an empty or non-string name", () => {
		expect(parseGuestName("   ")).toEqual({ ok: false, reason: "empty" });
		expect(parseGuestName(undefined)).toEqual({ ok: false, reason: "empty" });
	});

	test("allows up to the limit and refuses one more character", () => {
		expect(parseGuestName("a".repeat(GUEST_NAME_MAX_LENGTH)).ok).toBe(true);
		expect(parseGuestName("a".repeat(GUEST_NAME_MAX_LENGTH + 1))).toEqual({
			ok: false,
			reason: "too-long",
		});
	});

	test("counts an emoji as one character", () => {
		expect(parseGuestName("🙂".repeat(GUEST_NAME_MAX_LENGTH)).ok).toBe(true);
	});
});
