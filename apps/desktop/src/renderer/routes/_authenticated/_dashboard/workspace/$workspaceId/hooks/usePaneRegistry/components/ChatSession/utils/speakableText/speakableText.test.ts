import { describe, expect, it } from "bun:test";
import { speakableText } from "./speakableText";

describe("speakableText", () => {
	it("skips code, tables, images and addresses", () => {
		expect(
			speakableText(
				[
					"Run this:",
					"",
					"```bash",
					"rm -rf dist",
					"",
					"echo done",
					"```",
					"",
					"| a | b |",
					"| - | - |",
					"",
					"![shot](https://x.test/a.png)",
					"See https://x.test/docs for more.",
				].join("\n"),
			),
		).toEqual(["Run this:", "See for more."]);
	});

	it("reads the words inside the formatting", () => {
		expect(
			speakableText(
				"## Done\n\nI **fixed** the `Composer` in [the file](src/a.ts), *twice*.",
			),
		).toEqual(["Done", "I fixed the Composer in the file, twice."]);
	});

	it("pauses between list items", () => {
		expect(speakableText("- [x] one\n- two\n3. three")).toEqual([
			"one",
			"two",
			"three",
		]);
	});

	it("skips a fence that never closed, and keeps snake_case whole", () => {
		expect(speakableText("Use my_var_name.\n\n```ts\nconst a = 1;")).toEqual([
			"Use my_var_name.",
		]);
	});
});
