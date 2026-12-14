import { useLingui } from "@lingui/react/macro";
import { useTheme, useThemeStore } from "renderer/stores";
import {
	useInterfaceKnobs,
	useSetInterfaceKnobs,
} from "renderer/stores/interface-colors";
import { useSettingsSearchQuery } from "renderer/stores/settings-state";
import { darkTheme, getBuiltInTheme, lightTheme } from "shared/themes";
import { InterfaceColorsEditor } from "./components/InterfaceColorsEditor";
import {
	buildInterfaceTheme,
	INTERFACE_KNOB_DEFAULTS,
	INTERFACE_THEME_ID,
	type InterfaceKnobs,
} from "./utils/buildInterfaceTheme";

const BASE_THEMES = {
	light: getBuiltInTheme("dolphin-light") ?? lightTheme,
	dark: getBuiltInTheme("dolphin-dark") ?? darkTheme,
};

export function InterfaceColorsSection() {
	const { t } = useLingui();
	const searchQuery = useSettingsSearchQuery();
	const storedKnobs = useInterfaceKnobs();
	const setStoredKnobs = useSetInterfaceKnobs();
	const themeType = useTheme()?.type ?? "light";
	const knobs = storedKnobs ?? INTERFACE_KNOB_DEFAULTS[themeType];

	const apply = (next: InterfaceKnobs) => {
		setStoredKnobs(next);
		const theme = buildInterfaceTheme(next, {
			name: t({ message: "My colors" }),
			base: BASE_THEMES,
		});
		if (!theme) return;
		const themes = useThemeStore.getState();
		themes.upsertCustomThemes([theme]);
		if (themes.activeThemeId !== INTERFACE_THEME_ID) {
			themes.setTheme(INTERFACE_THEME_ID);
		}
	};

	const reset = () => {
		const themes = useThemeStore.getState();
		if (themes.activeThemeId === INTERFACE_THEME_ID) {
			themes.setTheme(BASE_THEMES[themeType].id);
		}
		themes.removeCustomTheme(INTERFACE_THEME_ID);
		setStoredKnobs(null);
	};

	return (
		<InterfaceColorsEditor
			canReset={storedKnobs !== null}
			knobs={knobs}
			onChange={apply}
			onReset={reset}
			searchQuery={searchQuery}
		/>
	);
}
