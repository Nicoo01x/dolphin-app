import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

export const CHAT_BACKDROP_VEIL_MIN = 0.8;
export const CHAT_BACKDROP_VEIL_MAX = 0.95;

export interface ChatBackdropPreference {
	backdropId: string | null;
	veil: number;
}

export const DEFAULT_CHAT_BACKDROP: ChatBackdropPreference = {
	backdropId: null,
	veil: 0.88,
};

interface ChatBackdropState extends ChatBackdropPreference {
	setBackdropId: (backdropId: string | null) => void;
	setVeil: (veil: number) => void;
}

function clampVeil(veil: number): number {
	if (!Number.isFinite(veil)) return DEFAULT_CHAT_BACKDROP.veil;
	return Math.min(
		CHAT_BACKDROP_VEIL_MAX,
		Math.max(CHAT_BACKDROP_VEIL_MIN, veil),
	);
}

export function restoreChatBackdrop(saved: unknown): ChatBackdropPreference {
	if (typeof saved !== "object" || saved === null) return DEFAULT_CHAT_BACKDROP;
	const { backdropId, veil } = saved as Record<string, unknown>;
	return {
		backdropId:
			typeof backdropId === "string" || backdropId === null
				? backdropId
				: DEFAULT_CHAT_BACKDROP.backdropId,
		veil:
			typeof veil === "number" ? clampVeil(veil) : DEFAULT_CHAT_BACKDROP.veil,
	};
}

const VERSION_0_DEFAULT_BACKDROP = "sierra";

/** Version 0 put a painting behind every chat by default; the chat starts plain now. */
export function migrateChatBackdrop(
	saved: unknown,
	version: number,
): ChatBackdropPreference {
	const restored = restoreChatBackdrop(saved);
	return version < 1 && restored.backdropId === VERSION_0_DEFAULT_BACKDROP
		? { ...restored, backdropId: null }
		: restored;
}

const useChatBackdropStore = create<ChatBackdropState>()(
	devtools(
		persist(
			(set) => ({
				...DEFAULT_CHAT_BACKDROP,
				setBackdropId: (backdropId) => set({ backdropId }),
				setVeil: (veil) => set({ veil: clampVeil(veil) }),
			}),
			{
				name: "chat-backdrop",
				version: 1,
				migrate: (persisted, version) =>
					migrateChatBackdrop(persisted, version) as ChatBackdropState,
				partialize: ({ backdropId, veil }) => ({ backdropId, veil }),
				merge: (persisted, current) => ({
					...current,
					...restoreChatBackdrop(persisted),
				}),
			},
		),
		{ name: "ChatBackdropStore" },
	),
);

export const useChatBackdropId = () =>
	useChatBackdropStore((state) => state.backdropId);
export const useChatBackdropVeil = () =>
	useChatBackdropStore((state) => state.veil);
export const useSetChatBackdropId = () =>
	useChatBackdropStore((state) => state.setBackdropId);
export const useSetChatBackdropVeil = () =>
	useChatBackdropStore((state) => state.setVeil);
