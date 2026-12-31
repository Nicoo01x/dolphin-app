import { describe, expect, test } from "bun:test";
import { SWEEP, sweepReaches } from "./sweep";

describe("sweepReaches", () => {
	test("gets to a composer at the bottom before one in the middle", () => {
		const low = sweepReaches({ top: 860, bottom: 980 }, 1000);
		const middle = sweepReaches({ top: 440, bottom: 560 }, 1000);
		expect(low).toBeGreaterThan(0);
		expect(low).toBeLessThan(middle);
		expect(middle).toBeLessThan(SWEEP.seconds);
	});

	test("never waits longer than the sweep", () => {
		expect(sweepReaches({ top: -9000, bottom: -8000 }, 1000)).toBe(
			SWEEP.seconds,
		);
		expect(sweepReaches({ top: 9000, bottom: 9100 }, 1000)).toBe(0);
	});
});
