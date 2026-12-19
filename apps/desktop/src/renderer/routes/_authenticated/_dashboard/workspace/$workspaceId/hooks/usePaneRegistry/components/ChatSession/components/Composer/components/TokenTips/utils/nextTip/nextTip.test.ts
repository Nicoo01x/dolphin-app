import { describe, expect, it } from "bun:test";
import { type NextTipInput, nextTip } from "./nextTip";

const DAY_MS = 24 * 60 * 60_000;
const base: NextTipInput = {
	now: 100 * DAY_MS,
	shownAt: { split: 0, compact: 0 },
	turnRunning: true,
	canCompact: true,
	usage: { contextUsed: 10_000, contextSize: 1_000_000 },
	split: { mode: "off", running: false, planStatus: null },
};
const heavy = { contextUsed: 180_000, contextSize: 1_000_000 };

describe("nextTip", () => {
	it("offers the split during a turn when the mode is off", () => {
		expect(nextTip(base)).toBe("split");
		expect(nextTip({ ...base, turnRunning: false })).toBeNull();
		expect(nextTip({ ...base, split: null })).toBeNull();
	});

	it("does not offer a split the project already has or turned down the mode for", () => {
		for (const split of [
			{ mode: "auto", running: false, planStatus: "applied" },
			{ mode: "off", running: false, planStatus: "applied" },
			{ mode: "off", running: true, planStatus: null },
		] as const) {
			expect(nextTip({ ...base, split })).toBeNull();
		}
	});

	it("offers to compact a heavy chat between turns", () => {
		const idle = { ...base, turnRunning: false, usage: heavy };
		expect(nextTip(idle)).toBe("compact");
		expect(
			nextTip({
				...idle,
				usage: { contextUsed: 125_000, contextSize: 200_000 },
			}),
		).toBe("compact");
		expect(nextTip({ ...idle, canCompact: false })).toBeNull();
		expect(nextTip({ ...idle, usage: null })).toBeNull();
	});

	it("stays quiet after showing a tip", () => {
		const split = base.now - 6 * DAY_MS;
		expect(nextTip({ ...base, shownAt: { split, compact: 0 } })).toBeNull();
		expect(
			nextTip({
				...base,
				turnRunning: false,
				usage: heavy,
				shownAt: { split: 0, compact: base.now - DAY_MS / 2 },
			}),
		).toBeNull();
	});

	it("leaves the corner to a recommendation that is waiting", () => {
		expect(
			nextTip({
				...base,
				turnRunning: false,
				usage: heavy,
				split: { mode: "suggest", running: false, planStatus: "suggested" },
			}),
		).toBeNull();
	});
});
