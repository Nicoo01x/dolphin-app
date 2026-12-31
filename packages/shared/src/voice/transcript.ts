export interface DictionaryEntry {
	/** How the word is written, such as a product or a person's name. */
	word: string;
	/** What dictation writes instead of it. */
	soundsLike: string[];
}

export const DICTIONARY_MAX_ENTRIES = 200;

interface Token {
	folded: string;
	start: number;
	end: number;
}

const WORD = /[\p{L}\p{N}]+/gu;

/** Lowercase and without accents, so "Trámitito" and "tramitito" match. */
function fold(text: string): string {
	return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

// Shorter words sound like too many others.
const SOUND_MIN_LETTERS = 5;

/** Roughly how a folded word sounds, so "dolfín" is heard as "Dolphin". */
function soundOf(folded: string): string {
	return folded
		.replace(/ph/g, "f")
		.replace(/(?<![cs])h/g, "")
		.replace(/qu(?=[ei])|k/g, "c")
		.replace(/v/g, "b")
		.replace(/z/g, "s")
		.replace(/y/g, "i")
		.replace(/(.)\1+/g, "$1");
}

function tokenize(text: string): Token[] {
	return Array.from(text.matchAll(WORD), (match) => ({
		folded: fold(match[0]),
		start: match.index,
		end: match.index + match[0].length,
	}));
}

/** Writes the user's own words their way wherever the transcript has them. */
export function applyDictionary(
	text: string,
	dictionary: readonly DictionaryEntry[],
): string {
	const rules = dictionary
		.flatMap(({ word, soundsLike }) =>
			[word, ...soundsLike].map((text) => {
				const spoken = tokenize(text).map((token) => token.folded);
				const letters = spoken.reduce((sum, part) => sum + part.length, 0);
				return {
					word: word.trim(),
					spoken,
					bySound: letters >= SOUND_MIN_LETTERS,
				};
			}),
		)
		.filter((rule) => rule.word !== "" && rule.spoken.length > 0)
		// "Dolphin Cloud" wins over "Dolphin".
		.sort((a, b) => b.spoken.length - a.spoken.length);
	if (rules.length === 0) return text;

	const tokens = tokenize(text);
	let result = "";
	let copied = 0;
	for (let index = 0; index < tokens.length; ) {
		const rule = rules.find(({ spoken, bySound }) =>
			spoken.every((part, offset) => {
				const token = tokens[index + offset];
				if (!token) return false;
				if (
					token.folded !== part &&
					!(bySound && soundOf(token.folded) === soundOf(part))
				)
					return false;
				const previous = tokens[index + offset - 1];
				return (
					offset === 0 ||
					(previous !== undefined &&
						/^[\s-]+$/.test(text.slice(previous.end, token.start)))
				);
			}),
		);
		const first = tokens[index];
		const last = rule && tokens[index + rule.spoken.length - 1];
		if (!rule || !first || !last) {
			index += 1;
			continue;
		}
		result += text.slice(copied, first.start) + rule.word;
		copied = last.end;
		index += rule.spoken.length;
	}
	return result + text.slice(copied);
}

/** Stands where words were dropped, so only their punctuation is mended. */
const GAP = "\uE000";
/** The same, where what follows starts a sentence now. */
const OPENING = "\uE001";

/** Sounds that are not a word in any language dictation hears. */
const HESITATION =
	/(?<![^\s,;:!?¡¿…("«])(?:e+h+m*|u+h+m*|u+m{2,}|h+m+|m{3,})(?=$|[\s,;!?…)"»]|[.:](?!\p{L}))/giu;
/**
 * Real words elsewhere (Portuguese "um"), so they only go when the pauses
 * around them say they were a hesitation.
 */
const PAUSED_FILLER = /(^|[,;:…]\s*|[.!?]\s+)(?:um|em|ah+)(?:,|…|\.{3})\s*/giu;
/** "Este, en cambio" can start a sentence, so this one needs a comma before. */
const PAUSED_ESTE = /(^|[,…]\s*)este+(?:,|…|\.{3})\s*/giu;
/**
 * Stutters. Words people double on purpose ("muy muy", "no no") are not here,
 * nor the ones that meet by chance ("x y y", "what it is is").
 */
const STUTTER =
	/(?<![\p{L}\p{N}])(el|la|los|las|un|una|de|del|que|en|con|por|para|lo|mi|the|an|i|to|and|of|it|we)(?:\s+\1)+(?![\p{L}\p{N}])/giu;

const AROUND_GAP =
	/([,;:]?)(\s*)(?:\uE000[ \t,]*)+((?:[.;:!?…]+(?=\s|$|["»)]))?)(\s*)/gu;

/** Drops hesitations and stutters and mends the punctuation they leave. */
export function removeFillers(text: string): string {
	return text
		.replace(HESITATION, GAP)
		.replace(PAUSED_FILLER, `$1${GAP}`)
		.replace(PAUSED_ESTE, `$1${GAP}`)
		.replace(STUTTER, "$1")
		.replace(
			AROUND_GAP,
			(
				match,
				comma: string,
				space: string,
				marks: string,
				after: string,
				at: number,
				whole: string,
			) => {
				const before = whole[at - 1] ?? "";
				const next = whole[at + match.length] ?? "";
				const line = (space + after).match(/\n+/)?.[0];
				if (!comma && (before === "" || /[.!?…¿¡]/.test(before)))
					return `${before === "" || /[¿¡]/.test(before) ? "" : (line ?? " ")}${OPENING}`;
				if (marks) return marks + after;
				if (next === "" || /[)"»]/.test(next)) return "";
				if (/[("«]/.test(before)) return "";
				return comma + (line ?? " ");
			},
		)
		.replace(
			/\uE001([¿¡]?)(\S*)/gu,
			(_match, mark: string, word: string) =>
				mark +
				// A file or a command keeps its letters: "package.json".
				(/\p{L}[._/-]\p{L}|\d/u.test(word)
					? word
					: word.replace(/^\p{Ll}/u, (letter) => letter.toUpperCase())),
		)
		.trim();
}
