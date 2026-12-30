import type {
	ComposerDraft,
	ComposerDraftSegment,
	PromptInputAttachment,
} from "@dolphin/chat-ui/PromptInput";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SavedDraft = {
	id: string;
	savedAt: number;
	segments: ComposerDraftSegment[];
	quotes: string[];
	attachmentNames: string[];
};

export type SaveDraftOutcome = "saved" | "full" | "failed";

/**
 * What bounds the store: this many drafts and this many characters in total.
 * A draft past either is refused, so nothing the user parked is ever dropped.
 */
export const MAX_SAVED_DRAFTS = 50;
export const MAX_SAVED_CHARS = 500_000;

/**
 * Files can't be written to localStorage, so they live here until the window
 * closes. A draft restored after that comes back with its text only.
 */
const heldAttachments = new Map<string, PromptInputAttachment[]>();

interface SavedDraftsState {
	drafts: SavedDraft[];
}

export const useSavedDraftsStore = create<SavedDraftsState>()(
	persist((): SavedDraftsState => ({ drafts: [] }), { name: "saved-drafts" }),
);

function segmentText(segment: ComposerDraftSegment): string {
	return segment.type === "chip" ? segment.chip.label : segment.text;
}

/** The one line that stands for a draft in the list. */
export function savedDraftTitle(draft: SavedDraft): string {
	const text = draft.segments.map(segmentText).join("").trim();
	const line = text.split("\n").find((candidate) => candidate.trim() !== "");
	return (
		line?.trim() ||
		draft.quotes[0]?.trim() ||
		draft.attachmentNames.join(", ")
	).slice(0, 200);
}

export function saveDraft(draft: ComposerDraft): SaveDraftOutcome {
	const { drafts } = useSavedDraftsStore.getState();
	const saved: SavedDraft = {
		id: crypto.randomUUID(),
		savedAt: Date.now(),
		segments: draft.segments,
		quotes: draft.quotes ?? [],
		attachmentNames: draft.attachments.map(({ file }) => file.name),
	};
	const next = [saved, ...drafts];
	if (
		next.length > MAX_SAVED_DRAFTS ||
		JSON.stringify(next).length > MAX_SAVED_CHARS
	) {
		return "full";
	}
	try {
		useSavedDraftsStore.setState({ drafts: next });
	} catch (error) {
		console.warn("[chat] could not save the draft for later", error);
		try {
			useSavedDraftsStore.setState({ drafts });
		} catch {}
		return "failed";
	}
	if (draft.attachments.length > 0) {
		heldAttachments.set(saved.id, draft.attachments);
	}
	return "saved";
}

/** Returns the way back: the draft in its place, with its files. */
export function removeSavedDraft(id: string): () => void {
	const { drafts } = useSavedDraftsStore.getState();
	const index = drafts.findIndex((draft) => draft.id === id);
	const removed = drafts[index];
	const attachments = heldAttachments.get(id);
	heldAttachments.delete(id);
	useSavedDraftsStore.setState({
		drafts: drafts.filter((draft) => draft.id !== id),
	});
	return () => {
		const { drafts: current } = useSavedDraftsStore.getState();
		if (!removed || current.some((draft) => draft.id === id)) return;
		if (attachments) heldAttachments.set(id, attachments);
		useSavedDraftsStore.setState({
			drafts: current.toSpliced(index, 0, removed),
		});
	};
}

/** Takes a draft off the list; `missingFiles` counts those a restart lost. */
export function takeSavedDraft(
	id: string,
): { draft: ComposerDraft; missingFiles: number } | null {
	const saved = useSavedDraftsStore
		.getState()
		.drafts.find((candidate) => candidate.id === id);
	if (!saved) return null;
	const attachments = heldAttachments.get(id) ?? [];
	removeSavedDraft(id);
	return {
		draft: {
			segments: saved.segments,
			attachments,
			...(saved.quotes.length > 0 ? { quotes: saved.quotes } : {}),
		},
		missingFiles: saved.attachmentNames.length - attachments.length,
	};
}
