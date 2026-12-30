import type { SessionSnapshot, TurnGroup } from "@dolphin/chat/core";
import { displayText, userMessageText } from "@dolphin/chat/core";
import type { UserMessage } from "@dolphin/chat/protocol";
import { withoutKeyPaths } from "../pastedKey";

const FILE_NAME_LIMIT = 60;

/** The conversation as a Markdown document: what was said, without the agent's tool work. */
export function chatMarkdown(
	groups: TurnGroup[],
	snapshot: SessionSnapshot,
	labels: { title: string; user: string; agent: string },
): string {
	const parts = [`# ${labels.title}`];
	let speaker: string | null = null;
	const say = (name: string, text: string) => {
		if (!text) return;
		if (name !== speaker) parts.push(`## ${name}`);
		speaker = name;
		parts.push(text);
	};
	for (const group of groups) {
		for (const entry of group.entries) {
			if (entry.kind !== "item") continue;
			const { item } = entry;
			if (item.kind === "user_message")
				say(
					labels.user,
					withoutKeyPaths(userMessageText(item as UserMessage)).trim(),
				);
			else if (item.kind === "agent_message")
				say(labels.agent, displayText(snapshot, item.id).trim());
		}
	}
	return `${parts.join("\n\n")}\n`;
}

/** The title as a file name every system accepts. */
export function chatFileName(title: string): string {
	const name = title
		// biome-ignore lint/suspicious/noControlCharactersInRegex: Windows rejects them in file names
		.replace(/[<>:"/\\|?*\u0000-\u001f]+/g, " ")
		.replace(/\s+/g, " ")
		.slice(0, FILE_NAME_LIMIT)
		.replace(/^[. ]+|[. ]+$/g, "");
	return `${name || "chat"}.md`;
}
