import { describe, expect, test } from "bun:test";
import { squareCrop } from "./avatarImage";

describe("squareCrop", () => {
	test("centers the square on a wide image and shrinks it to the limit", () => {
		expect(squareCrop(1200, 800)).toEqual({
			sourceX: 200,
			sourceY: 0,
			sourceSize: 800,
			outputSize: 256,
		});
	});

	test("keeps a small image at its own size", () => {
		expect(squareCrop(100, 180)).toEqual({
			sourceX: 0,
			sourceY: 40,
			sourceSize: 100,
			outputSize: 100,
		});
	});
});
