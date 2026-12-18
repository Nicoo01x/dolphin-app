import { expect, test } from "bun:test";
import { costRatio } from "./costRatio";

const rates = { opus: 5, sonnet: 3, haiku: 1 };

test("says how much cheaper a model is than the main one", () => {
	expect(costRatio(rates, "opus", "haiku")).toBe(5);
	expect(costRatio(rates, "opus", "sonnet")).toBe(1.7);
});

test("says nothing when it is not cheaper or the price is unknown", () => {
	expect(costRatio(rates, "opus", "opus")).toBeNull();
	expect(costRatio(rates, "haiku", "opus")).toBeNull();
	expect(costRatio(rates, "opus", "other")).toBeNull();
	expect(costRatio(rates, "opus", undefined)).toBeNull();
});
