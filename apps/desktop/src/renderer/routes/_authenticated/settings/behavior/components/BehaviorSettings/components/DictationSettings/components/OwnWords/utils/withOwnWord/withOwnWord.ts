import type { DictionaryEntry } from "@dolphin/shared/voice";

/** Adds a word; one already there keeps what it was heard as and gains the new. */
export function withOwnWord(
	words: readonly DictionaryEntry[],
	word: string,
	heard: string,
): DictionaryEntry[] {
	const written = word.trim();
	const same = (text: string, other: string) =>
		text.toLowerCase() === other.toLowerCase();
	const known = words.find((entry) => same(entry.word, written));
	const soundsLike = [
		...(known?.soundsLike ?? []),
		...heard.split(",").map((text) => text.trim()),
	].filter(
		(text, index, all) =>
			text !== "" && all.findIndex((other) => same(other, text)) === index,
	);
	const entry = { word: written, soundsLike };
	return known
		? words.map((other) => (other === known ? entry : other))
		: [...words, entry];
}
