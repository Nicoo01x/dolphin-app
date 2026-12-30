import { describe, expect, test } from "bun:test";
import { chatActivity, groupChats } from "./sessionGroups";

const chat = (id: string, status: string, updatedAt: number, live = true) => ({
	id,
	status,
	updatedAt,
	live,
});

describe("groupChats", () => {
	test("puts the chats that need an answer apart, newest first", () => {
		const groups = groupChats([
			chat("old-ask", "awaiting_input", 1),
			chat("done", "idle", 9),
			chat("busy", "running", 5),
			chat("new-ask", "awaiting_input", 3),
			chat("booting", "starting", 6),
		]);
		expect(groups.waiting.map((c) => c.id)).toEqual(["new-ask", "old-ask"]);
		expect(groups.working.map((c) => c.id)).toEqual(["booting", "busy"]);
		expect(groups.resting.map((c) => c.id)).toEqual(["done"]);
	});

	test("a stored status means nothing once the agent is not running", () => {
		expect(chatActivity(chat("a", "awaiting_input", 1, false))).toBe("resting");
		expect(chatActivity(chat("b", "running", 1, false))).toBe("resting");
	});
});
