import { describe, expect, it } from "bun:test";
import { toAppDisplayName } from "./app-display-name";

describe("toAppDisplayName", () => {
	it("keeps every app name unchanged with the default display name", () => {
		for (const name of ["Dolphin", "Dolphin Canary", "Dolphin (my-branch)"]) {
			expect(toAppDisplayName(name, "Dolphin")).toBe(name);
		}
	});

	it("swaps only the product name and keeps the suffix", () => {
		expect(toAppDisplayName("Dolphin", "Dolphin")).toBe("Dolphin");
		expect(toAppDisplayName("Dolphin Canary", "Dolphin")).toBe(
			"Dolphin Canary",
		);
		expect(toAppDisplayName("Dolphin (my-branch)", "Dolphin")).toBe(
			"Dolphin (my-branch)",
		);
	});

	it("swaps the new product name too", () => {
		expect(toAppDisplayName("Dolphin", "Dolphin")).toBe("Dolphin");
		expect(toAppDisplayName("Dolphin Canary", "Acme")).toBe("Acme Canary");
	});

	it("leaves a name without the product name alone", () => {
		expect(toAppDisplayName("Electron", "Dolphin")).toBe("Electron");
	});
});
