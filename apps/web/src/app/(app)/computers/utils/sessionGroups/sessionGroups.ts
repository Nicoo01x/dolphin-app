export type ChatActivity = "waiting" | "working" | "resting";

type ChatLike = { live: boolean; status: string; updatedAt: number };

export function chatActivity(chat: ChatLike): ChatActivity {
	if (!chat.live) return "resting";
	if (chat.status === "awaiting_input") return "waiting";
	if (chat.status === "running" || chat.status === "starting") return "working";
	return "resting";
}

/** Chats that need an answer first, then the ones at work, newest first in each. */
export function groupChats<T extends ChatLike>(
	chats: readonly T[],
): Record<ChatActivity, T[]> {
	const groups: Record<ChatActivity, T[]> = {
		waiting: [],
		working: [],
		resting: [],
	};
	for (const chat of [...chats].sort((a, b) => b.updatedAt - a.updatedAt)) {
		groups[chatActivity(chat)].push(chat);
	}
	return groups;
}
