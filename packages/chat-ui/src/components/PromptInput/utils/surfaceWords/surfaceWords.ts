import { gsap } from "gsap";
import type { LexicalEditor } from "lexical";
import { prefersCalm, sweepReaches } from "../../components/VoiceGlow";
import type { InsertedText } from "../insertTranscript";

/** Faintest first; the styles are in the composer's stylesheet. */
const STAGES = ["composer-word-deep", "composer-word-rising"] as const;
const WORD_SECONDS = 0.18;
// However long the text, nobody waits for it.
const MAX_SECONDS = 0.3;

/**
 * Writes the words just dictated as the arc of light goes over the composer,
 * hidden until then. It paints them with highlights, because the editor owns its DOM and undoes any other change.
 */
export function surfaceWords(
	editor: LexicalEditor,
	{ key, start, end }: InsertedText,
): void {
	if (typeof Highlight === "undefined" || prefersCalm()) return;
	const element = editor.getElementByKey(key);
	const node =
		element &&
		document.createTreeWalker(element, NodeFilter.SHOW_TEXT).nextNode();
	if (!element || !node?.textContent || node.textContent.length < end) return;
	const text = node.textContent.slice(start, end);
	const words = Array.from(text.matchAll(/\S+/g), (match) => {
		const word = document.createRange();
		word.setStart(node, start + match.index);
		word.setEnd(node, start + match.index + match[0].length);
		return word;
	});
	if (words.length === 0) return;

	const highlights = STAGES.map((name) => {
		const highlight = CSS.highlights.get(name) ?? new Highlight();
		CSS.highlights.set(name, highlight);
		return highlight;
	});
	const clear = () => {
		for (const highlight of highlights)
			for (const word of words) highlight.delete(word);
	};
	const stagger = Math.min(0.045, MAX_SECONDS / words.length);
	// They start to show when the light is on them.
	const wait = Math.max(
		0,
		sweepReaches(element.getBoundingClientRect(), window.innerHeight) - 0.04,
	);
	const clock = { seconds: -wait };
	const total = stagger * words.length + WORD_SECONDS;
	const paint = () => {
		words.forEach((word, index) => {
			const progress = (clock.seconds - index * stagger) / WORD_SECONDS;
			const stage = progress >= 1 ? -1 : progress < 0.45 ? 0 : 1;
			highlights.forEach((highlight, at) => {
				if (at === stage) highlight.add(word);
				else highlight.delete(word);
			});
		});
	};
	paint();
	gsap.to(clock, {
		seconds: total,
		duration: total + wait,
		ease: "none",
		onUpdate: paint,
		onComplete: clear,
	});
}
