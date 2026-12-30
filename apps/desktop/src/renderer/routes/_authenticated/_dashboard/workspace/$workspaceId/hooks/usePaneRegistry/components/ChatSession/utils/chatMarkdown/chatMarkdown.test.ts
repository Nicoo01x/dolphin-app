import { describe, expect, test } from "bun:test";
import type { TurnGroup } from "@dolphin/chat/core";
import { emptySnapshot } from "@dolphin/chat/core";
import { chatFileName, chatMarkdown } from "./chatMarkdown";

const labels = { title: "Fix login", user: "You", agent: "Claude" };

function user(id: string, text: string) {
	return {
		kind: "item",
		item: { id, kind: "user_message", content: [{ type: "text", text }] },
	};
}

describe("chatMarkdown", () => {
	test("names each speaker once per run and leaves other entries out", () => {
		const groups = [
			{ entries: [user("1", "First"), user("2", "  Second ")] },
			{
				entries: [
					{ kind: "item", item: { id: "3", kind: "tool_call" } },
					user("4", "   "),
					user("5", "Third"),
				],
			},
		] as unknown as TurnGroup[];
		expect(chatMarkdown(groups, emptySnapshot(), labels)).toBe(
			"# Fix login\n\n## You\n\nFirst\n\nSecond\n\nThird\n",
		);
	});

	test("an empty chat is only its title", () => {
		expect(chatMarkdown([], emptySnapshot(), labels)).toBe("# Fix login\n");
	});
});

describe("chatFileName", () => {
	test("keeps readable names and drops what a system rejects", () => {
		expect(chatFileName("Fix login: step 1/2?")).toBe("Fix login step 1 2.md");
		expect(chatFileName("Añadí más café")).toBe("Añadí más café.md");
	});

	test("never ends up empty, dotted or too long", () => {
		expect(chatFileName("...")).toBe("chat.md");
		expect(chatFileName("a".repeat(200))).toBe(`${"a".repeat(60)}.md`);
	});
});
