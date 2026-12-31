import { expect, test } from "bun:test";
import { splitAtPauses } from "./split-at-pauses";

const SECOND = 16_000;

test("a short recording stays whole", () => {
	const pcm = new Float32Array(SECOND);
	expect(splitAtPauses(pcm, 10 * SECOND)).toHaveLength(1);
	expect(splitAtPauses(pcm, Number.POSITIVE_INFINITY)).toHaveLength(1);
});

test("cuts in the pause, keeps every sample and never exceeds the limit", () => {
	const pcm = new Float32Array(25 * SECOND).fill(0.5);
	pcm.fill(0, 8 * SECOND, 8.5 * SECOND);
	const pieces = splitAtPauses(pcm, 10 * SECOND);
	const total = pieces.reduce((sum, piece) => sum + piece.length, 0);
	expect(total).toBe(pcm.length);
	expect(Math.max(...pieces.map((piece) => piece.length))).toBeLessThanOrEqual(
		10 * SECOND,
	);
	const cut = pieces[0]?.length ?? 0;
	expect(cut).toBeGreaterThanOrEqual(8 * SECOND);
	expect(cut).toBeLessThanOrEqual(8.5 * SECOND);
});
