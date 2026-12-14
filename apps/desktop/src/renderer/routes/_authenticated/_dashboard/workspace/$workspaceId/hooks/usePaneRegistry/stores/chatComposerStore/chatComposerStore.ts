import { create } from "zustand";

export interface ChatComposerTarget {
	addFiles(files: File[]): void;
	/** Add text to the draft without sending it. */
	insertPrompt?(text: string): void;
	focus?(): void;
}

interface MountedComposer {
	workspaceId: string;
	target: ChatComposerTarget;
	focusOrder: number;
	/** The chat pane's terminal id, which agent bindings are keyed by. */
	terminalId?: string;
}

let focusCount = 0;

interface ChatComposerStore {
	composers: Record<string, MountedComposer>;
	register: (
		id: string,
		workspaceId: string,
		target: ChatComposerTarget,
		terminalId?: string,
	) => void;
	markActive: (id: string) => void;
	unregister: (id: string) => void;
}

export const useChatComposerStore = create<ChatComposerStore>()((set) => ({
	composers: {},
	register: (id, workspaceId, target, terminalId) =>
		set((state) => ({
			composers: {
				...state.composers,
				[id]: { workspaceId, target, focusOrder: 0, terminalId },
			},
		})),
	markActive: (id) =>
		set((state) => {
			const composer = state.composers[id];
			if (!composer) return state;
			return {
				composers: {
					...state.composers,
					[id]: { ...composer, focusOrder: ++focusCount },
				},
			};
		}),
	unregister: (id) =>
		set((state) => {
			const { [id]: _removed, ...rest } = state.composers;
			return { composers: rest };
		}),
}));

function lastActive(
	composers: Record<string, MountedComposer>,
	workspaceId: string,
	matches: (composer: MountedComposer) => boolean = () => true,
): MountedComposer | null {
	let latest: MountedComposer | null = null;
	for (const composer of Object.values(composers)) {
		if (composer.workspaceId !== workspaceId || !matches(composer)) continue;
		if (!latest || composer.focusOrder > latest.focusOrder) {
			latest = composer;
		}
	}
	return latest;
}

export function lastActiveChatComposer(
	composers: Record<string, MountedComposer>,
	workspaceId: string,
): ChatComposerTarget | null {
	return lastActive(composers, workspaceId)?.target ?? null;
}

/** Terminal id of the chat focused last in this workspace, if any. */
export function lastActiveChatTerminalId(
	composers: Record<string, MountedComposer>,
	workspaceId: string,
): string | null {
	return (
		lastActive(composers, workspaceId, (composer) => !!composer.terminalId)
			?.terminalId ?? null
	);
}

/** The mounted composer of the chat bound to this terminal, if any. */
export function chatComposerForTerminal(
	composers: Record<string, MountedComposer>,
	workspaceId: string,
	terminalId: string,
): ChatComposerTarget | null {
	return (
		lastActive(
			composers,
			workspaceId,
			(composer) => composer.terminalId === terminalId,
		)?.target ?? null
	);
}
