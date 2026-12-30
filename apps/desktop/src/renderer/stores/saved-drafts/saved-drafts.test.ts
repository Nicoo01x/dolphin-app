import { beforeEach, describe, expect, test } from "bun:test";
import type { ComposerDraft } from "@dolphin/chat-ui/PromptInput";
import {
	MAX_SAVED_CHARS,
	MAX_SAVED_DRAFTS,
	removeSavedDraft,
	saveDraft,
	savedDraftTitle,
	takeSavedDraft,
	useSavedDraftsStore,
} from "./saved-drafts";

const text = (value: string): ComposerDraft => ({
	segments: [{ type: "text", text: value }],
	attachments: [],
});
const drafts = () => useSavedDraftsStore.getState().drafts;

beforeEach(() => {
	useSavedDraftsStore.setState({ drafts: [] });
});

describe("saved drafts", () => {
	test("keeps the newest first and gives a draft back once", () => {
		saveDraft(text("first"));
		saveDraft(text("second"));
		expect(drafts().map(savedDraftTitle)).toEqual(["second", "first"]);

		const id = drafts()[1]?.id ?? "";
		expect(takeSavedDraft(id)?.draft).toEqual(text("first"));
		expect(takeSavedDraft(id)).toBeNull();
		expect(drafts().map(savedDraftTitle)).toEqual(["second"]);
	});

	test("brings files back with the draft, quotes included", () => {
		const attachment = { id: "a", file: new File(["x"], "notes.txt") };
		const draft = { segments: [], attachments: [attachment], quotes: ["why"] };
		saveDraft(draft);
		const taken = takeSavedDraft(drafts()[0]?.id ?? "");
		expect(taken).toEqual({ draft, missingFiles: 0 });
	});

	test("counts the files a restart lost", () => {
		useSavedDraftsStore.setState({
			drafts: [
				{
					id: "old",
					savedAt: 1,
					segments: [],
					quotes: [],
					attachmentNames: ["a.png", "b.png"],
				},
			],
		});
		expect(takeSavedDraft("old")?.missingFiles).toBe(2);
	});

	test("refuses a draft past the limits instead of dropping an old one", () => {
		for (let index = 0; index < MAX_SAVED_DRAFTS; index++) {
			expect(saveDraft(text(`draft ${index}`))).toBe("saved");
		}
		expect(saveDraft(text("one too many"))).toBe("full");
		expect(drafts()).toHaveLength(MAX_SAVED_DRAFTS);

		useSavedDraftsStore.setState({ drafts: [] });
		expect(saveDraft(text("x".repeat(MAX_SAVED_CHARS)))).toBe("full");
	});

	test("removes one without touching the rest", () => {
		saveDraft(text("keep"));
		saveDraft(text("drop"));
		removeSavedDraft(drafts()[0]?.id ?? "");
		expect(drafts().map(savedDraftTitle)).toEqual(["keep"]);
	});

	test("titles a draft with its first written line, then quote, then files", () => {
		const base = {
			id: "1",
			savedAt: 1,
			segments: [],
			quotes: [],
			attachmentNames: ["a.png"],
		};
		expect(savedDraftTitle(base)).toBe("a.png");
		expect(savedDraftTitle({ ...base, quotes: ["quoted"] })).toBe("quoted");
		expect(
			savedDraftTitle({
				...base,
				segments: [{ type: "text", text: "\n\n fix it\nnow" }],
			}),
		).toBe("fix it");
	});
});
