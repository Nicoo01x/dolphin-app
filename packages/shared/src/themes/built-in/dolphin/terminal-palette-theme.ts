import type { TerminalColors, Theme, UIColors } from "../../types";

type Rgb = readonly [number, number, number];

const MIN_TEXT_CONTRAST = 4.5;
const BLACK: Rgb = [0, 0, 0];
const WHITE: Rgb = [255, 255, 255];

function parseHex(hex: string): Rgb {
	const value = hex.replace("#", "");
	const full =
		value.length === 3
			? value
					.split("")
					.map((c) => c + c)
					.join("")
			: value.slice(0, 6);
	return [
		Number.parseInt(full.slice(0, 2), 16),
		Number.parseInt(full.slice(2, 4), 16),
		Number.parseInt(full.slice(4, 6), 16),
	];
}

function toHex([r, g, b]: Rgb): string {
	return `#${[r, g, b]
		.map((c) =>
			Math.round(Math.min(255, Math.max(0, c)))
				.toString(16)
				.padStart(2, "0"),
		)
		.join("")}`;
}

/** `color-mix(in srgb, a percent%, b)`. */
export function mixHex(a: string, b: string, percent: number): string {
	return toHex(mixRgb(parseHex(a), parseHex(b), percent));
}

function mixRgb(a: Rgb, b: Rgb, percent: number): Rgb {
	const p = percent / 100;
	return [
		a[0] * p + b[0] * (1 - p),
		a[1] * p + b[1] * (1 - p),
		a[2] * p + b[2] * (1 - p),
	];
}

function luminance([r, g, b]: Rgb): number {
	const channel = (c: number) => {
		const s = c / 255;
		return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
	};
	return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: string, b: string): number {
	const first = luminance(parseHex(a));
	const second = luminance(parseHex(b));
	return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

/** Pushes a color toward black or white until it reads on every surface. */
function readableOn(color: string, surfaces: string[], light: boolean): string {
	const extreme = light ? BLACK : WHITE;
	for (let step = 0; step <= 20; step++) {
		const candidate = toHex(
			mixRgb(extreme, parseHex(color), (step / 20) * 100),
		);
		if (
			surfaces.every((s) => contrastRatio(candidate, s) >= MIN_TEXT_CONTRAST)
		) {
			return candidate;
		}
	}
	return toHex(extreme);
}

function betterTextOn(surface: string, candidates: string[]): string {
	return candidates.reduce((best, c) =>
		contrastRatio(c, surface) > contrastRatio(best, surface) ? c : best,
	);
}

function withAlpha(hex: string, alpha: number): string {
	const [r, g, b] = parseHex(hex);
	return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface PaletteThemeMeta {
	id: string;
	name: string;
	type: "dark" | "light";
}

/** Dolphin's "match the terminal" rule: app surfaces are the text mixed into the terminal background. */
export function themeFromTerminalPalette(
	meta: PaletteThemeMeta,
	palette: TerminalColors,
): Theme {
	const light = meta.type === "light";
	const background = palette.background;
	const surfacesToward = (tint: string) => ({
		popover: mixHex(tint, background, 5),
		muted: mixHex(tint, background, 7),
		accent: mixHex(tint, background, 12),
	});
	const towardText = surfacesToward(palette.foreground);
	const extreme = light ? "#000000" : "#ffffff";
	const surfaces = Object.values(towardText).every(
		(s) => contrastRatio(extreme, s) >= MIN_TEXT_CONTRAST,
	)
		? towardText
		: surfacesToward(light ? "#ffffff" : "#000000");
	const text = readableOn(
		palette.foreground,
		[background, ...Object.values(surfaces)],
		light,
	);
	const mutedText = readableOn(
		mixHex(palette.foreground, background, 70),
		[background, surfaces.muted],
		light,
	);
	const accentColor = palette.blue;
	const primaryText = [background, text].find(
		(c) => contrastRatio(c, accentColor) >= MIN_TEXT_CONTRAST,
	);
	const primary = primaryText ? accentColor : text;
	const primaryForeground = primaryText ?? background;
	const border = mixHex(palette.foreground, background, 10);

	const ui: UIColors = {
		background,
		foreground: text,
		card: surfaces.popover,
		cardForeground: text,
		popover: surfaces.popover,
		popoverForeground: text,
		primary,
		primaryForeground,
		secondary: surfaces.muted,
		secondaryForeground: text,
		muted: surfaces.muted,
		mutedForeground: mutedText,
		accent: surfaces.accent,
		accentForeground: text,
		tertiary: mixHex(palette.foreground, background, 3),
		tertiaryActive: mixHex(palette.foreground, background, 9),
		destructive: palette.red,
		destructiveForeground: betterTextOn(palette.red, [background, text]),
		warning: palette.yellow,
		warningForeground: betterTextOn(palette.yellow, [background, text]),
		success: palette.green,
		border,
		input: border,
		ring: accentColor,
		sidebar: background,
		sidebarForeground: text,
		sidebarPrimary: primary,
		sidebarPrimaryForeground: primaryForeground,
		sidebarAccent: surfaces.accent,
		sidebarAccentForeground: text,
		sidebarBorder: border,
		sidebarRing: accentColor,
		chart1: palette.blue,
		chart2: palette.green,
		chart3: palette.yellow,
		chart4: palette.magenta,
		chart5: palette.cyan,
		highlightMatch: withAlpha(accentColor, 0.2),
		highlightActive: withAlpha(accentColor, 0.5),
		highlight: primary,
		highlightForeground: primaryForeground,
	};

	return {
		id: meta.id,
		name: meta.name,
		author: "Dolphin",
		type: meta.type,
		isBuiltIn: true,
		ui,
		terminal: palette,
	};
}
