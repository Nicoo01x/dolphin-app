import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

export type TokenTip = "split" | "compact";

export interface TokenTipsState {
	enabled: boolean;
	/** When each tip was last on screen, in ms. */
	shownAt: Record<TokenTip, number>;
	setEnabled: (enabled: boolean) => void;
	markShown: (tip: TokenTip, at: number) => void;
}

export const useTokenTipsStore = create<TokenTipsState>()(
	devtools(
		persist(
			(set) => ({
				enabled: true,
				shownAt: { split: 0, compact: 0 },
				setEnabled: (enabled) => set({ enabled }),
				markShown: (tip, at) =>
					set(({ shownAt }) => ({ shownAt: { ...shownAt, [tip]: at } })),
			}),
			{
				name: "token-tips-v1",
				version: 1,
				partialize: ({ enabled, shownAt }) => ({ enabled, shownAt }),
			},
		),
		{ name: "TokenTips" },
	),
);
