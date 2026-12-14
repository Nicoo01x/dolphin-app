import { useLayoutEffect } from "react";
import { useDolphinShell } from "renderer/hooks/useDolphinShell";

/** Puts `data-shell="next"` on <html>, which the `shell-next:` Tailwind variant keys on. */
export function DolphinShellSync() {
	const isDolphinShell = useDolphinShell();

	useLayoutEffect(() => {
		const root = document.documentElement;
		if (isDolphinShell) root.dataset.shell = "next";
		else delete root.dataset.shell;
	}, [isDolphinShell]);

	return null;
}
