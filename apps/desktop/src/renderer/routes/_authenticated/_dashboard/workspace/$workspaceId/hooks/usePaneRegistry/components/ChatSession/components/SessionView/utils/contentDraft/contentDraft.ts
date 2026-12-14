import { splitQuotedReplies, userMessageText } from "@dolphin/chat/core";
import type { UserContent } from "@dolphin/chat/protocol";
import type { ComposerDraft } from "@dolphin/chat-ui/PromptInput";

export function contentDraft(content: UserContent[]): ComposerDraft {
	const { quotes, text } = splitQuotedReplies(userMessageText({ content }));
	return {
		segments: [{ type: "text", text }],
		attachments: [],
		...(quotes.length > 0 ? { quotes } : {}),
	};
}
