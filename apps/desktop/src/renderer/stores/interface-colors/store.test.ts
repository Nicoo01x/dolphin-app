import { describe, expect, it } from "bun:test";
import { restoreInterfaceKnobs } from "./store";

describe("restoreInterfaceKnobs", () => {
	it("has no knobs when nothing is saved", () => {
		expect(restoreInterfaceKnobs(undefined)).toBeNull();
	});

	it("restores saved knobs and keeps the contrast in range", () => {
		expect(
			restoreInterfaceKnobs({
				knobs: {
					accent: "#7aa2f7",
					surface: "#1a1b26",
					ink: "#c0caf5",
					contrast: 140,
				},
			}),
		).toEqual({
			accent: "#7aa2f7",
			surface: "#1a1b26",
			ink: "#c0caf5",
			contrast: 100,
		});
	});

	it("drops knobs with a missing color", () => {
		expect(
			restoreInterfaceKnobs({ knobs: { accent: "#fff", contrast: 0 } }),
		).toBeNull();
	});
});
