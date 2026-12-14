import { describe, expect, test } from "bun:test";
import { isShellDraft, shellCommandOf } from "./shellCommand";

describe("shellCommandOf", () => {
	test("takes the command after a leading bang", () => {
		expect(shellCommandOf("  !claude mcp login linear ")).toBe(
			"claude mcp login linear",
		);
		expect(shellCommandOf("!")).toBe("");
		expect(shellCommandOf("run !ls")).toBeNull();
	});
});

describe("isShellDraft", () => {
	test("is on only when the draft starts with a bang", () => {
		expect(
			isShellDraft({
				segments: [{ type: "text", text: "!ls" }],
				attachments: [],
			}),
		).toBe(true);
		expect(
			isShellDraft({
				segments: [{ type: "text", text: "ls" }],
				attachments: [],
			}),
		).toBe(false);
		expect(isShellDraft(undefined)).toBe(false);
	});
});
