import { describe, expect, test } from "bun:test";
import { sameRepository } from "./sameRepository";

describe("sameRepository", () => {
	test("ignores case, a trailing slash and .git, as the boot runner does; an empty origin matches nothing", () => {
		const url = "https://github.com/Nicoo01x/dolphin-app.git";
		expect(
			sameRepository("https://github.com/Nicoo01x/dolphin-app\n", url),
		).toBe(true);
		expect(sameRepository("https://github.com/Nicoo01x/other.git", url)).toBe(
			false,
		);
		expect(sameRepository("", "")).toBe(false);
	});
});
