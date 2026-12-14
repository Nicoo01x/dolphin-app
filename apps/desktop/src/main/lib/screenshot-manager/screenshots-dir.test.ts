import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { resolveScreenshotsDir } from "./screenshots-dir";

describe("resolveScreenshotsDir", () => {
	test("uses the Dolphin screenshots folder", () => {
		expect(resolveScreenshotsDir("/pics")).toBe(
			join("/pics", "Dolphin Screenshots"),
		);
	});
});
