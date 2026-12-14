import { describe, expect, it } from "bun:test";
import { getBuiltInTheme, type Theme } from "shared/themes";
import {
	buildInterfaceTheme,
	contrastRatio,
	INTERFACE_KNOB_DEFAULTS,
	INTERFACE_THEME_ID,
	parseHexColor,
} from "./buildInterfaceTheme";

const base = {
	light: getBuiltInTheme("dolphin-light") as Theme,
	dark: getBuiltInTheme("dolphin-dark") as Theme,
};

function ratio(one: string, other: string): number {
	const a = parseHexColor(one);
	const b = parseHexColor(other);
	if (!a || !b) throw new Error("not a hex color");
	return contrastRatio(a, b);
}

describe("buildInterfaceTheme", () => {
	it("builds a light theme from the light defaults", () => {
		const theme = buildInterfaceTheme(INTERFACE_KNOB_DEFAULTS.light, {
			name: "Mine",
			base,
		});
		expect(theme?.id).toBe(INTERFACE_THEME_ID);
		expect(theme?.type).toBe("light");
		expect(theme?.ui.background).toBe("#fcfcfc");
		expect(theme?.ui.primary).toBe("#181818");
	});

	it("picks the dark base when the surface is dark", () => {
		const theme = buildInterfaceTheme(
			{ accent: "#7aa2f7", surface: "#1a1b26", ink: "#c0caf5", contrast: 40 },
			{ name: "Mine", base },
		);
		expect(theme?.type).toBe("dark");
		expect(theme?.ui.destructive).toBe(base.dark.ui.destructive);
		expect(theme?.terminal?.background).toBe("#1a1b26");
	});

	it("keeps text readable when the ink is close to the surface", () => {
		const theme = buildInterfaceTheme(
			{ accent: "#fafafa", surface: "#ffffff", ink: "#eeeeee", contrast: 0 },
			{ name: "Mine", base },
		);
		if (!theme) throw new Error("no theme");
		expect(
			ratio(theme.ui.foreground, theme.ui.background),
		).toBeGreaterThanOrEqual(4.5);
		expect(
			ratio(theme.ui.mutedForeground, theme.ui.muted),
		).toBeGreaterThanOrEqual(4.5);
		expect(ratio(theme.ui.primary, theme.ui.background)).toBeGreaterThanOrEqual(
			3,
		);
	});

	it("sets the planes further apart as the contrast grows", () => {
		const knobs = INTERFACE_KNOB_DEFAULTS.dark;
		const flat = buildInterfaceTheme(knobs, { name: "Mine", base });
		const stark = buildInterfaceTheme(
			{ ...knobs, contrast: 100 },
			{ name: "Mine", base },
		);
		if (!flat || !stark) throw new Error("no theme");
		expect(ratio(stark.ui.card, stark.ui.background)).toBeGreaterThan(
			ratio(flat.ui.card, flat.ui.background),
		);
	});

	it("returns nothing for a color that is not hex", () => {
		expect(
			buildInterfaceTheme(
				{ ...INTERFACE_KNOB_DEFAULTS.light, accent: "#12" },
				{ name: "Mine", base },
			),
		).toBeNull();
	});
});
