import { FONT_FAMILY_MAX_LENGTH } from "@dolphin/shared/settings-constraints";
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

const FALLBACK_STACK =
	'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"';
const FONT_VARIABLES = ["--font-sans", "--default-font-family"] as const;

interface InterfaceFontState {
	family: string | null;
	setFamily: (family: string | null) => void;
}

/** A family name goes into a CSS string: refuse anything that could close it. */
export function cleanFamily(family: unknown): string | null {
	if (typeof family !== "string") return null;
	const trimmed = family.trim();
	if (!trimmed || trimmed.length > FONT_FAMILY_MAX_LENGTH) return null;
	return /["';{}<>\\\p{Cc}]/u.test(trimmed) ? null : trimmed;
}

export function restoreInterfaceFont(saved: unknown): string | null {
	if (typeof saved !== "object" || saved === null) return null;
	return cleanFamily((saved as Record<string, unknown>).family);
}

export function interfaceFontStack(family: string): string {
	return `"${family}", ${FALLBACK_STACK}`;
}

export function applyInterfaceFont(
	root: HTMLElement,
	family: string | null,
): void {
	for (const variable of FONT_VARIABLES) {
		if (family) root.style.setProperty(variable, interfaceFontStack(family));
		else root.style.removeProperty(variable);
	}
}

const useInterfaceFontStore = create<InterfaceFontState>()(
	devtools(
		persist(
			(set) => ({
				family: null,
				setFamily: (family) => set({ family: cleanFamily(family) }),
			}),
			{
				name: "interface-font",
				partialize: ({ family }) => ({ family }),
				merge: (persisted, current) => ({
					...current,
					family: restoreInterfaceFont(persisted),
				}),
			},
		),
		{ name: "InterfaceFontStore" },
	),
);

/** Applies the saved font before the first paint and on every change. */
export function syncInterfaceFont(root: HTMLElement): () => void {
	applyInterfaceFont(root, useInterfaceFontStore.getState().family);
	return useInterfaceFontStore.subscribe((state) =>
		applyInterfaceFont(root, state.family),
	);
}

export const useInterfaceFont = () =>
	useInterfaceFontStore((state) => state.family);
export const useSetInterfaceFont = () =>
	useInterfaceFontStore((state) => state.setFamily);
