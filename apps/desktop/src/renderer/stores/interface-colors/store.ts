import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

export interface StoredInterfaceKnobs {
	accent: string;
	surface: string;
	ink: string;
	contrast: number;
}

interface InterfaceColorsState {
	knobs: StoredInterfaceKnobs | null;
	setKnobs: (knobs: StoredInterfaceKnobs | null) => void;
}

export function restoreInterfaceKnobs(
	saved: unknown,
): StoredInterfaceKnobs | null {
	if (typeof saved !== "object" || saved === null) return null;
	const { knobs } = saved as Record<string, unknown>;
	if (typeof knobs !== "object" || knobs === null) return null;
	const { accent, surface, ink, contrast } = knobs as Record<string, unknown>;
	if (
		typeof accent !== "string" ||
		typeof surface !== "string" ||
		typeof ink !== "string" ||
		typeof contrast !== "number" ||
		!Number.isFinite(contrast)
	) {
		return null;
	}
	return {
		accent,
		surface,
		ink,
		contrast: Math.min(100, Math.max(0, contrast)),
	};
}

const useInterfaceColorsStore = create<InterfaceColorsState>()(
	devtools(
		persist(
			(set) => ({
				knobs: null,
				setKnobs: (knobs) => set({ knobs }),
			}),
			{
				name: "interface-colors",
				partialize: ({ knobs }) => ({ knobs }),
				merge: (persisted, current) => ({
					...current,
					knobs: restoreInterfaceKnobs(persisted),
				}),
			},
		),
		{ name: "InterfaceColorsStore" },
	),
);

export const useInterfaceKnobs = () =>
	useInterfaceColorsStore((state) => state.knobs);
export const useSetInterfaceKnobs = () =>
	useInterfaceColorsStore((state) => state.setKnobs);
