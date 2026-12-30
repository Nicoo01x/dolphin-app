import { expect, test } from "bun:test";
import { createCommandIds } from "./commandIds";

test("a retry keeps its id, another request or a finished one does not", () => {
	const ids = createCommandIds();
	const first = ids.idFor("chat", "hello");
	expect(ids.idFor("chat", "hello")).toBe(first);
	const other = ids.idFor("chat", "bye");
	expect(other).not.toBe(first);
	ids.done();
	expect(ids.idFor("chat", "bye")).not.toBe(other);
});
