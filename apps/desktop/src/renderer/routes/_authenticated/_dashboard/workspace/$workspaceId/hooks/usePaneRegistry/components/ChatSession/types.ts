/**
 * Where a branched conversation continues. Lives with the chat views rather
 * than with the hook that performs the fork: the views offer the choice, and
 * only one of the two surfaces knows how to carry it out.
 */
export type ChatForkTarget = "workspace" | "worktree";

/** An edited message: the message it replaces, its new text, and the conversation before it. */
export type ChatEditRequest = {
	itemId: string;
	messageText: string;
	transcript: string;
};

/** What a side chat opens with: a question already sent, or text quoted in its composer. */
export type AsideRequest = { question?: string; quote?: string };

export type ChatExportTarget = "file" | "clipboard";
