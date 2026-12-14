import { describe, expect, test } from "bun:test";
import { generateAvatar, generatedAvatarSvg } from "./generated-avatar";

describe("generated avatar", () => {
	test("renders the same cells for the same seed", () => {
		expect(generateAvatar("Ada Lovelace")).toEqual(
			generateAvatar("Ada Lovelace"),
		);
		expect(generatedAvatarSvg("Ada Lovelace")).toBe(
			generatedAvatarSvg("  ada lovelace "),
		);
	});

	test("renders different cells for different seeds", () => {
		expect(generatedAvatarSvg("Ada")).not.toBe(generatedAvatarSvg("Grace"));
	});

	test("fills the whole grid, also for an empty seed", () => {
		const avatar = generateAvatar("");
		expect(avatar.cells).toHaveLength(avatar.gridSize * avatar.gridSize);
		for (const cell of avatar.cells) {
			expect(cell.fill).toMatch(/^hsl\([\d.]+ [\d.]+% [\d.]+%\)$/);
		}
	});
});
