import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

/** Read once per launch by `useDolphinShell`. */
interface DolphinShellState {
	enabled: boolean;
	setEnabled: (enabled: boolean) => void;
}

export const useDolphinShellStore = create<DolphinShellState>()(
	devtools(
		persist(
			(set) => ({
				enabled: true,
				setEnabled: (enabled) => set({ enabled }),
			}),
			{ name: "dolphin-shell" },
		),
		{ name: "DolphinShellStore" },
	),
);
