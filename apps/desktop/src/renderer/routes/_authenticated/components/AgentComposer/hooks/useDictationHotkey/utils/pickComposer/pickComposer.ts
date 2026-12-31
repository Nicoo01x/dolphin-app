import type { PromptInputHandle } from "@dolphin/chat-ui/PromptInput";
import type { RefObject } from "react";

interface Candidate {
	root: RefObject<HTMLElement | null>;
	input: RefObject<PromptInputHandle | null>;
	focusedAt: number;
}

/**
 * The composer a dictation goes to: the one already recording, else the one
 * used last among those on screen. A dialog in front leaves the ones behind it out.
 */
export function pickComposer<T extends Candidate>(
	composers: readonly T[],
): T | undefined {
	const recording = composers.find((composer) =>
		composer.input.current?.isDictating(),
	);
	if (recording) return recording;
	const visible = composers.filter((composer) =>
		composer.root.current?.checkVisibility({ visibilityProperty: true }),
	);
	const inDialog = visible.filter((composer) =>
		composer.root.current?.closest('[role="dialog"]'),
	);
	const reachable = inDialog.length > 0 ? inDialog : visible;
	// On a tie, the one mounted last.
	return reachable.reduce<T | undefined>(
		(best, composer) =>
			best && best.focusedAt > composer.focusedAt ? best : composer,
		undefined,
	);
}
