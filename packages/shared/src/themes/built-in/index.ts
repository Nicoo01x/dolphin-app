import type { Theme } from "../types";
import { catppuccinLatteTheme } from "./catppuccin-latte";
import { dolphinThemes } from "./dolphin/dolphin-themes";
import { darkTheme } from "./ember";
import { lightTheme } from "./light";
import { monokaiTheme } from "./monokai";
import { solarizedLightTheme } from "./solarized-light";
import { vellumTheme } from "./vellum";
/**
 * All built-in themes
 */
export const builtInThemes: Theme[] = [
	darkTheme,
	lightTheme,
	monokaiTheme,
	catppuccinLatteTheme,
	solarizedLightTheme,
	vellumTheme,
	...dolphinThemes,
];

/**
 * Default theme ID
 */
export const DEFAULT_THEME_ID = "dark";

/**
 * Get a built-in theme by ID
 */
export function getBuiltInTheme(id: string): Theme | undefined {
	return builtInThemes.find((theme) => theme.id === id);
}

// Re-export individual themes
export {
	catppuccinLatteTheme,
	darkTheme,
	lightTheme,
	monokaiTheme,
	solarizedLightTheme,
	vellumTheme,
};
