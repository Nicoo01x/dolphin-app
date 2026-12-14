import { describe, expect, test } from "bun:test";
import type { SessionConfigOption } from "@dolphin/chat/protocol";
import { effortGlowLevel } from "./effortGlowLevel";

function effortAt(currentValue: string): SessionConfigOption[] {
	return [
		{ id: "model", label: "Model", category: "model", options: [] },
		{
			id: "effort",
			label: "Effort",
			category: "thought_level",
			currentValue,
			options: [],
		},
	];
}

describe("effortGlowLevel", () => {
	test("grows with the effort above medium", () => {
		expect(effortGlowLevel(effortAt("medium"))).toBe(0);
		expect(effortGlowLevel(effortAt("high"))).toBe(1);
		expect(effortGlowLevel(effortAt("xhigh"))).toBe(2);
		expect(effortGlowLevel(effortAt("max"))).toBe(3);
	});

	test("reads an effort named after its model", () => {
		expect(effortGlowLevel(effortAt("claude-opus-5-5-xhigh"))).toBe(2);
		expect(effortGlowLevel(effortAt("grok-4.7-high"))).toBe(1);
	});

	test("stays dark without an effort option", () => {
		expect(effortGlowLevel(undefined)).toBe(0);
		expect(effortGlowLevel([])).toBe(0);
	});
});
