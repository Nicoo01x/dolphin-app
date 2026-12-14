import type { ComposerDraft } from "@dolphin/chat-ui/PromptInput";

/** The command after a leading `!`, or null when the text is a prompt. */
export function shellCommandOf(text: string): string | null {
	const trimmed = text.trimStart();
	return trimmed.startsWith("!") ? trimmed.slice(1).trim() : null;
}

export function isShellDraft(draft: ComposerDraft | null | undefined): boolean {
	const first = draft?.segments[0];
	return first !== undefined && first.type !== "chip"
		? first.text.trimStart().startsWith("!")
		: false;
}
