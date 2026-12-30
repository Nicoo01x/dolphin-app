const drafts = new Map<string, string>();

/** What was typed and not sent, kept while the tab lives so leaving a chat loses nothing. */
export function readDraft(key: string): string {
	return drafts.get(key) ?? "";
}

export function saveDraft(key: string, text: string): void {
	if (text) drafts.set(key, text);
	else drafts.delete(key);
}

export function addToDraft(key: string, texts: readonly string[]): void {
	saveDraft(key, [...texts, readDraft(key)].filter(Boolean).join("\n\n"));
}
