import { useDolphinShellStore } from "renderer/stores/dolphin-shell";

let launchValue: boolean | undefined;

/**
 * Whether this launch runs the redesigned shell: the Experimental setting at
 * the first call, kept for the whole launch so a toggle never swaps layouts
 * (and remounts open terminals) mid-session.
 */
export function useDolphinShell(): boolean {
	launchValue ??= useDolphinShellStore.getState().enabled;
	return launchValue;
}
