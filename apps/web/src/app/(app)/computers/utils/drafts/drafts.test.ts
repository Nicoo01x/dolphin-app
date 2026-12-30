import { expect, test } from "bun:test";
import { addToDraft, readDraft, saveDraft } from "./drafts";

test("unsent messages go before what was being typed", () => {
	saveDraft("a", "typing");
	addToDraft("a", ["first", "second"]);
	expect(readDraft("a")).toBe("first\n\nsecond\n\ntyping");
	expect(readDraft("b")).toBe("");
	saveDraft("a", "");
	expect(readDraft("a")).toBe("");
});
