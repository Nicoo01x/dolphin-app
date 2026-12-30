import { useCallback, useSyncExternalStore } from "react";
import { speakableText } from "../../utils/speakableText";

/** One reply speaks at a time across the window; the voices are the system's own. */
let readingId: string | null = null;
let run = 0;
const listeners = new Set<() => void>();

function setReading(id: string | null) {
	readingId = id;
	for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

/** Stops the reply being read, when it is one `belongs` accepts. */
export function stopReadingAloud(belongs: (id: string) => boolean): void {
	if (readingId === null || !belongs(readingId)) return;
	run += 1;
	setReading(null);
	window.speechSynthesis.cancel();
}

function readAloud(id: string, markdown: string, lang: string): boolean {
	const paragraphs = speakableText(markdown);
	if (paragraphs.length === 0) return false;
	window.speechSynthesis.cancel();
	run += 1;
	const thisRun = run;
	const finish = () => {
		if (run === thisRun) setReading(null);
	};
	paragraphs.forEach((paragraph, index) => {
		const utterance = new SpeechSynthesisUtterance(paragraph);
		utterance.lang = lang;
		utterance.onerror = finish;
		if (index === paragraphs.length - 1) utterance.onend = finish;
		window.speechSynthesis.speak(utterance);
	});
	setReading(id);
	return true;
}

export function useReadAloud(id: string): {
	reading: boolean;
	/** Starts, or stops this reply; false when it holds nothing to say. */
	toggle: (markdown: string, lang: string) => boolean;
} {
	const reading = useSyncExternalStore(subscribe, () => readingId === id);
	const toggle = useCallback(
		(markdown: string, lang: string) => {
			if (readingId !== id) return readAloud(id, markdown, lang);
			stopReadingAloud((reading) => reading === id);
			return true;
		},
		[id],
	);
	return { reading, toggle };
}
