import type { Theme, UIColors } from "shared/themes";

export const INTERFACE_THEME_ID = "dolphin-custom";

export interface InterfaceKnobs {
	accent: string;
	surface: string;
	ink: string;
	/** 0 keeps every plane close to the surface, 100 sets them clearly apart. */
	contrast: number;
}

export const INTERFACE_KNOB_DEFAULTS: Record<"light" | "dark", InterfaceKnobs> =
	{
		light: {
			accent: "#181818",
			surface: "#fcfcfc",
			ink: "#181818",
			contrast: 0,
		},
		dark: {
			accent: "#f0f0f0",
			surface: "#101010",
			ink: "#f0f0f0",
			contrast: 0,
		},
	};

const TEXT_FLOOR = 4.5;
const CONTROL_FLOOR = 3;

type Rgb = readonly [number, number, number];

const BLACK: Rgb = [0, 0, 0];
const WHITE: Rgb = [255, 255, 255];

export function parseHexColor(value: string): Rgb | null {
	const hex = value.trim().replace(/^#/, "");
	if (/^[0-9a-f]{3}$/i.test(hex)) {
		const [r, g, b] = [...hex].map((digit) =>
			Number.parseInt(digit + digit, 16),
		);
		return [r ?? 0, g ?? 0, b ?? 0];
	}
	if (!/^[0-9a-f]{6}$/i.test(hex)) return null;
	return [
		Number.parseInt(hex.slice(0, 2), 16),
		Number.parseInt(hex.slice(2, 4), 16),
		Number.parseInt(hex.slice(4, 6), 16),
	];
}

function toHex(color: Rgb): string {
	return `#${color
		.map((channel) =>
			Math.round(Math.min(255, Math.max(0, channel)))
				.toString(16)
				.padStart(2, "0"),
		)
		.join("")}`;
}

function toRgba(color: Rgb, alpha: number): string {
	const [r, g, b] = color.map(Math.round);
	return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function luminance(color: Rgb): number {
	const [r, g, b] = color.map((channel) => {
		const value = channel / 255;
		return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

export function contrastRatio(one: Rgb, other: Rgb): number {
	const a = luminance(one);
	const b = luminance(other);
	return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function mix(from: Rgb, to: Rgb, amount: number): Rgb {
	const part = Math.min(1, Math.max(0, amount));
	return [
		from[0] + (to[0] - from[0]) * part,
		from[1] + (to[1] - from[1]) * part,
		from[2] + (to[2] - from[2]) * part,
	];
}

/** Moves the color away from the background in small steps until it reads. */
function readable(color: Rgb, background: Rgb, floor: number): Rgb {
	if (contrastRatio(color, background) >= floor) return color;
	const target =
		contrastRatio(WHITE, background) >= contrastRatio(BLACK, background)
			? WHITE
			: BLACK;
	for (let step = 1; step <= 20; step++) {
		const moved = mix(color, target, step / 20);
		if (contrastRatio(moved, background) >= floor) return moved;
	}
	return target;
}

export function isDarkSurface(surface: string): boolean {
	const color = parseHexColor(surface);
	if (!color) return false;
	return contrastRatio(WHITE, color) >= contrastRatio(BLACK, color);
}

interface BuildOptions {
	name: string;
	base: Record<"light" | "dark", Theme>;
}

export function buildInterfaceTheme(
	knobs: InterfaceKnobs,
	{ name, base }: BuildOptions,
): Theme | null {
	const surface = parseHexColor(knobs.surface);
	const ink = parseHexColor(knobs.ink);
	const accent = parseHexColor(knobs.accent);
	if (!surface || !ink || !accent) return null;

	const type = isDarkSurface(knobs.surface) ? "dark" : "light";
	const away = type === "dark" ? WHITE : BLACK;
	const separation = Math.min(100, Math.max(0, knobs.contrast)) / 100;
	const plane = (depth: number) =>
		mix(surface, away, depth * (0.03 + separation * 0.09));
	const raised = type === "dark" ? plane(1.6) : mix(surface, WHITE, 0.7);

	const text = readable(ink, surface, TEXT_FLOOR);
	const mutedText = readable(mix(ink, surface, 0.4), plane(1.5), TEXT_FLOOR);
	const primary = readable(accent, surface, CONTROL_FLOOR);
	const onPrimary =
		contrastRatio(WHITE, primary) >= contrastRatio(BLACK, primary)
			? WHITE
			: BLACK;
	const ring = readable(mix(text, surface, 0.55), surface, CONTROL_FLOOR);
	const border = plane(1.3);

	const baseTheme = base[type];
	const ui: UIColors = {
		...baseTheme.ui,
		background: toHex(surface),
		foreground: toHex(text),
		card: toHex(plane(1)),
		cardForeground: toHex(text),
		popover: toHex(raised),
		popoverForeground: toHex(text),
		primary: toHex(primary),
		primaryForeground: toHex(onPrimary),
		secondary: toHex(plane(1.5)),
		secondaryForeground: toHex(text),
		muted: toHex(plane(1.5)),
		mutedForeground: toHex(mutedText),
		accent: toHex(plane(1.5)),
		accentForeground: toHex(text),
		tertiary: toHex(plane(1)),
		tertiaryActive: toHex(plane(1.5)),
		border: toHex(border),
		input: toHex(plane(2.2)),
		ring: toHex(ring),
		sidebar: toHex(plane(1)),
		sidebarForeground: toHex(text),
		sidebarPrimary: toHex(primary),
		sidebarPrimaryForeground: toHex(onPrimary),
		sidebarAccent: toHex(plane(2)),
		sidebarAccentForeground: toHex(text),
		sidebarBorder: toHex(border),
		sidebarRing: toHex(ring),
		highlightMatch: toRgba(text, 0.15),
		highlightActive: toRgba(text, 0.35),
		highlight: toHex(primary),
		highlightForeground: toHex(onPrimary),
	};

	return {
		id: INTERFACE_THEME_ID,
		name,
		author: "Dolphin",
		type,
		ui,
		terminal: baseTheme.terminal && {
			...baseTheme.terminal,
			background: toHex(surface),
			foreground: toHex(text),
			cursor: toHex(text),
			cursorAccent: toHex(surface),
			selectionBackground: toHex(mix(surface, text, 0.25)),
		},
		isCustom: true,
	};
}
