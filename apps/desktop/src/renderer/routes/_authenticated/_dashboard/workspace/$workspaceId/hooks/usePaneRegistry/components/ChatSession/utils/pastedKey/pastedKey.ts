import type { ComposerChip } from "@dolphin/chat-ui/PromptInput";

// The key shapes, the public prefixes and the randomness check come from
// T3 Code (MIT, github.com/pingdotgg/t3code, client-runtime/secretRequest.ts).

interface KeyShape {
	name: string;
	/** Group 1 is the documented prefix; group 2, if any, is the random part. */
	pattern: RegExp;
	/** Alphabet of the random part, so readable slugs don't match. */
	body: "alnum" | "letters" | null;
}

// Tokens with a documented prefix and length only: a false positive interrupts
// an ordinary paste, so an unlisted shape is left alone.
const KEY_SHAPES: readonly KeyShape[] = [
	{
		name: "OPENROUTER_API_KEY",
		pattern: /^(sk-or-v1-)[0-9a-f]{64}$/,
		body: null,
	},
	{
		name: "ANTHROPIC_API_KEY",
		pattern: /^(sk-ant-(?:api03|admin01)-)([A-Za-z0-9_-]{93})AA$/,
		body: "alnum",
	},
	{
		name: "CLAUDE_CODE_OAUTH_TOKEN",
		pattern: /^(sk-ant-oat01-)[A-Za-z0-9_-]{80,120}$/,
		body: "alnum",
	},
	{
		name: "OPENAI_API_KEY",
		pattern:
			/^(sk-(?:proj|svcacct|admin)-)(?:[A-Za-z0-9_-]{74}|[A-Za-z0-9_-]{58})T3BlbkFJ(?:[A-Za-z0-9_-]{74}|[A-Za-z0-9_-]{58})$/,
		body: "alnum",
	},
	{
		name: "OPENAI_API_KEY",
		pattern: /^(sk-)[A-Za-z0-9]{20}T3BlbkFJ[A-Za-z0-9]{20}$/,
		body: "alnum",
	},
	{
		name: "GITHUB_TOKEN",
		pattern: /^(gh[pousr]_)[A-Za-z0-9]{36}$/,
		body: "alnum",
	},
	{
		name: "GITHUB_TOKEN",
		pattern: /^(github_pat_)[A-Za-z0-9]{22}_[A-Za-z0-9]{59}$/,
		body: "alnum",
	},
	{
		name: "GOOGLE_API_KEY",
		pattern: /^(AIza)[0-9A-Za-z_-]{35}$/,
		body: "alnum",
	},
	{ name: "GROQ_API_KEY", pattern: /^(gsk_)[A-Za-z0-9]{52}$/, body: "alnum" },
	{ name: "XAI_API_KEY", pattern: /^(xai-)[A-Za-z0-9]{80}$/, body: "alnum" },
	{ name: "HF_TOKEN", pattern: /^(hf_)[A-Za-z]{34}$/, body: "letters" },
	{
		name: "PERPLEXITY_API_KEY",
		pattern: /^(pplx-)[A-Za-z0-9]{48}$/,
		body: "alnum",
	},
	{
		name: "REPLICATE_API_TOKEN",
		pattern: /^(r8_)[A-Za-z0-9]{37}$/,
		body: "alnum",
	},
	{
		name: "STRIPE_SECRET_KEY",
		pattern: /^((?:sk|rk)_(?:live|test)_)[A-Za-z0-9]{24,247}$/,
		body: "alnum",
	},
	{ name: "NPM_TOKEN", pattern: /^(npm_)[A-Za-z0-9]{36}$/, body: "alnum" },
	{
		name: "LINEAR_API_KEY",
		pattern: /^(lin_api_)[A-Za-z0-9]{40}$/,
		body: "alnum",
	},
	{
		name: "SENDGRID_API_KEY",
		pattern: /^(SG\.)[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}$/,
		body: "alnum",
	},
	{
		name: "SLACK_TOKEN",
		pattern: /^(xox[bp]-)\d{6,}-\d{6,}(?:-\d{6,})?-[A-Za-z0-9]{24,64}$/,
		body: null,
	},
];

// Build tools ship these variables to the browser: already public.
const PUBLIC_PREFIXES = [
	"NEXT_PUBLIC_",
	"NUXT_PUBLIC_",
	"EXPO_PUBLIC_",
	"PUBLIC_",
	"VITE_",
	"REACT_APP_",
	"VUE_APP_",
	"GATSBY_",
	"STORYBOOK_",
];

// Longer than any shape above; a longer run is encoded data, not a key.
const MAX_KEY_LENGTH = 512;
const TOKEN = /[A-Za-z0-9][A-Za-z0-9_.-]{19,}/g;
const ASSIGNED_TO =
	/(?:^|[\s"'`([{,;])((?:export[ \t]+)?([A-Za-z_][A-Za-z0-9_]{0,63})[ \t]*=[ \t]*(["']?))$/;
/** Enough to hold `export`, the longest name and the spaces around `=`. */
const ASSIGNMENT_LENGTH = 96;

interface PastedKey {
	/** From the `NAME=` it was pasted with, or guessed from its shape. */
	name: string;
	value: string;
}

export interface KeyChipData {
	keyId: string;
}

const KEY_ICON_URL = `data:image/svg+xml,${encodeURIComponent(
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#767676" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="#767676"/></svg>',
)}`;

// Random bodies mix cases with two capitals in a row (and a digit, when the
// alphabet has them); camelCase names almost never do.
function looksRandom(body: string, alphabet: "alnum" | "letters"): boolean {
	return (
		/[a-z]/.test(body) &&
		/[A-Z]{2}/.test(body) &&
		(alphabet === "letters" || /\d/.test(body))
	);
}

function keyNameOf(value: string): string | null {
	for (const { name, pattern, body } of KEY_SHAPES) {
		const match = pattern.exec(value);
		if (!match) continue;
		const random = match[2] ?? value.slice(match[1]?.length ?? 0);
		return body === null || looksRandom(random, body) ? name : null;
	}
	return null;
}

/**
 * The paste with its keys taken out, in order; null when it has none. The text
 * parts keep every space and line break around the keys.
 */
export function splitPastedKeys(paste: string): (PastedKey | string)[] | null {
	const text = paste.replace(/\r\n?/g, "\n").trim();
	const parts: (PastedKey | string)[] = [];
	let from = 0;
	for (const match of text.matchAll(TOKEN)) {
		const value = match[0].replace(/\.+$/, "");
		const shapeName = value.length > MAX_KEY_LENGTH ? null : keyNameOf(value);
		if (!shapeName) continue;
		const before = text.slice(
			Math.max(from, match.index - ASSIGNMENT_LENGTH),
			match.index,
		);
		const [, assignment = "", assigned, quote = ""] =
			ASSIGNED_TO.exec(before) ?? [];
		if (
			assigned &&
			PUBLIC_PREFIXES.some((prefix) =>
				assigned.toUpperCase().startsWith(prefix),
			)
		) {
			continue;
		}
		const start = match.index - assignment.length;
		const end = match.index + value.length;
		if (start > from) parts.push(text.slice(from, start));
		parts.push({ name: assigned ?? shapeName, value });
		from = quote && text.startsWith(quote, end) ? end + 1 : end;
	}
	if (from === 0) return null;
	if (from < text.length) parts.push(text.slice(from));
	return parts;
}

/** `serialized` is what the draft saves, so it names the key and no more. */
export function keyChip(
	name: string,
	keyId: string,
	description: string,
): ComposerChip {
	return {
		label: name,
		serialized: `{{${name}:${keyId}}}`,
		iconUrl: KEY_ICON_URL,
		description,
		data: { keyId } satisfies KeyChipData,
	};
}

export function keyIdOf(chip: ComposerChip): string | null {
	const keyId = (chip.data as Partial<KeyChipData> | undefined)?.keyId;
	return typeof keyId === "string" ? keyId : null;
}

/** What the agent reads in place of the key. English: it is for the agent. */
export function keyReference(name: string, path: string): string {
	return `${name} (saved in \`${path}\`; read it inside commands and never print it)`;
}

const KEY_REFERENCE =
	/([^\s(]+) \(saved in `[^`\n]+`; read it inside commands and never print it\)/g;

/** The chip of a sent message whose text is a key reference. */
export function sentKeyChip(text: string): ComposerChip | null {
	const shown = withoutKeyPaths(text);
	const name = shown === text ? null : shown.match(/^`([^`]+)`$/)?.[1];
	return name ? { label: name, serialized: text, iconUrl: KEY_ICON_URL } : null;
}

/** The text with each key reference cut down to the key's name, for people. */
export function withoutKeyPaths(text: string): string {
	return text.replace(KEY_REFERENCE, "`$1`");
}
