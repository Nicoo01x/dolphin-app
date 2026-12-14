import { describe, expect, it } from "bun:test";
import { dolphinThemes } from "./dolphin-themes";
import {
	contrastRatio,
	mixHex,
	themeFromTerminalPalette,
} from "./terminal-palette-theme";
import { DOLPHIN_DARK_PALETTES } from "./terminal-palettes";

describe("dolphinThemes", () => {
	it("ships Dolphin's skins, Mar and its sixteen palettes", () => {
		expect(dolphinThemes.map((theme) => theme.name)).toEqual([
			"Dolphin oscuro",
			"Dolphin claro",
			"Mar",
			"Catppuccin Mocha",
			"Tokyo Night",
			"Dracula",
			"Rose Pine",
			"Gruvbox Dark",
			"One Dark",
			"Everforest Dark",
			"Night Owl",
			"Solarized Dark",
			"Rose Pine Dawn",
			"Tokyo Night Light",
			"Gruvbox Light",
			"One Light",
			"Everforest Light",
		]);
	});

	it("keeps text readable on every surface", () => {
		for (const { name, ui } of dolphinThemes) {
			for (const surface of [ui.background, ui.card, ui.popover, ui.muted]) {
				expect({
					name,
					ratio: contrastRatio(ui.foreground, surface) >= 4.5,
				}).toEqual({
					name,
					ratio: true,
				});
			}
			expect({
				name,
				ratio: contrastRatio(ui.primaryForeground, ui.primary) >= 4.5,
			}).toEqual({
				name,
				ratio: true,
			});
		}
	});

	it("gives every skin a terminal that reads on its own background", () => {
		for (const { name, terminal } of dolphinThemes) {
			expect({
				name,
				readable:
					terminal !== undefined &&
					contrastRatio(terminal.foreground, terminal.background) >= 4.5,
			}).toEqual({ name, readable: true });
		}
	});
});

describe("themeFromTerminalPalette", () => {
	it("mixes the text into the terminal background like color-mix", () => {
		expect(mixHex("#ffffff", "#000000", 10)).toBe("#1a1a1a");
		const theme = themeFromTerminalPalette(
			{ id: "dolphin-dracula", name: "Dracula", type: "dark" },
			DOLPHIN_DARK_PALETTES.Dracula,
		);
		expect(theme.ui.background).toBe("#282a36");
		expect(theme.ui.popover).toBe(mixHex("#f8f8f2", "#282a36", 5));
		expect(theme.ui.primary).toBe("#bd93f9");
		expect(theme.terminal).toBe(DOLPHIN_DARK_PALETTES.Dracula);
	});
});
