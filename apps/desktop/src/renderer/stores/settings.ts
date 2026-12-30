import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ChangesOpenTarget = "pane" | "tab";

/** The workspace's own branch folder, or the project's main checkout. */
export type TerminalStartIn = "workspace" | "project";

interface Settings {
	diffStyle: "split" | "unified";
	showDiffComments: boolean;
	expandUnchanged: boolean;
	/** How the top-bar Changes button (and ⌘⇧G) opens the Changes surface:
	 * split the current tab, or focus/create a dedicated tab. */
	changesOpenTarget: ChangesOpenTarget;
	/** Where a terminal opens when nothing else picks its folder. */
	terminalStartIn: TerminalStartIn;
	dictationEnabled: boolean;
	/** Offers the prompt the agent predicts next in an empty chat composer. */
	suggestNextPrompt: boolean;
	/** Stays quiet when a turn just finishes; permissions, questions and failures still notify. */
	notifyOnlyWhenNeeded: boolean;
	showDolphinAnywhereButton: boolean;
	showRailUsage: boolean;
}

interface SettingsStore extends Settings {
	update: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
}

export const useSettings = create<SettingsStore>()(
	persist(
		(set) => ({
			diffStyle: "split",
			showDiffComments: true,
			expandUnchanged: false,
			changesOpenTarget: "pane",
			terminalStartIn: "workspace",
			dictationEnabled: true,
			suggestNextPrompt: true,
			notifyOnlyWhenNeeded: false,
			showDolphinAnywhereButton: true,
			showRailUsage: true,
			update: (key, value) => set({ [key]: value }),
		}),
		{ name: "settings" },
	),
);
