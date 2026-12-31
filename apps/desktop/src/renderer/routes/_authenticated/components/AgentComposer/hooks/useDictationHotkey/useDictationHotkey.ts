import type { PromptInputHandle } from "@dolphin/chat-ui/PromptInput";
import { type RefObject, useEffect, useRef } from "react";
import { useHotkey } from "renderer/hotkeys";
import { pickComposer } from "./utils/pickComposer";

/** Held longer than this, letting go of the keys ends the dictation. */
const HOLD_MS = 350;

interface Composer {
	root: RefObject<HTMLElement | null>;
	input: RefObject<PromptInputHandle | null>;
	focusedAt: number;
}

// The keys reach every composer on screen; only one of them answers.
const composers = new Set<Composer>();

const MODIFIERS = new Set(["Control", "Shift", "Alt", "Meta"]);
let stopWaiting = () => {};

/**
 * Calls back once the shortcut is let go. Any of its keys counts, since macOS
 * keeps quiet about a letter released under Cmd, and so does leaving the window.
 */
function onRelease(code: string, released: () => void): void {
	stopWaiting();
	const onKeyUp = (event: KeyboardEvent) => {
		if (event.code === code || MODIFIERS.has(event.key)) end();
	};
	const end = () => {
		stopWaiting();
		released();
	};
	window.addEventListener("keyup", onKeyUp, true);
	window.addEventListener("blur", end);
	stopWaiting = () => {
		window.removeEventListener("keyup", onKeyUp, true);
		window.removeEventListener("blur", end);
		stopWaiting = () => {};
	};
}

/** Dictates into this composer with the keyboard: press twice, or hold. */
export function useDictationHotkey({
	root,
	input,
	enabled,
}: Pick<Composer, "root" | "input"> & { enabled: boolean }): void {
	const composerRef = useRef<Composer | null>(null);

	useEffect(() => {
		const element = root.current;
		if (!enabled || !element) return;
		const composer: Composer = { root, input, focusedAt: 0 };
		composerRef.current = composer;
		composers.add(composer);
		const onFocus = () => {
			composer.focusedAt = performance.now();
		};
		element.addEventListener("focusin", onFocus);
		return () => {
			element.removeEventListener("focusin", onFocus);
			composers.delete(composer);
			composerRef.current = null;
		};
	}, [root, input, enabled]);

	useHotkey(
		"DICTATE",
		(event) => {
			if (event.repeat) return;
			const composer = composerRef.current;
			if (!composer || pickComposer([...composers]) !== composer) return;
			const handle = input.current;
			if (!handle) return;
			if (handle.isDictating()) {
				handle.finishDictation();
				return;
			}
			const pressedAt = performance.now();
			const started = handle.startDictation();
			onRelease(event.code, () => {
				if (performance.now() - pressedAt < HOLD_MS) return;
				// The microphone may still be opening when the keys go up.
				void started.then(() => input.current?.finishDictation());
			});
		},
		{ enabled },
	);
}
