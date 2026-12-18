import { describe, expect, it } from "bun:test";
import { blurAt, opacityAt, scaleAt, shouldDismiss } from "./dragPhysics";

describe("dragPhysics", () => {
	it("shrinks the card as it moves away", () => {
		expect(scaleAt(0)).toBe(1);
		expect(scaleAt(192)).toBeCloseTo(0.7818, 3);
		expect(scaleAt(340)).toBeCloseTo(0.519, 3);
		expect(scaleAt(460)).toBeCloseTo(0.2213, 3);
		expect(scaleAt(900)).toBe(0.12);
	});

	it("fades and blurs only far from rest", () => {
		expect(opacityAt(340)).toBe(1);
		expect(opacityAt(460)).toBeCloseTo(0.9144, 3);
		expect(blurAt(192)).toBe(0);
		expect(blurAt(340)).toBeCloseTo(1.29, 2);
	});

	it("dismisses by distance or by a fast throw", () => {
		expect(shouldDismiss(300, 0)).toBe(false);
		expect(shouldDismiss(300, 1000)).toBe(true);
		expect(shouldDismiss(200, 2000)).toBe(false);
		expect(shouldDismiss(460, 0)).toBe(true);
	});
});
