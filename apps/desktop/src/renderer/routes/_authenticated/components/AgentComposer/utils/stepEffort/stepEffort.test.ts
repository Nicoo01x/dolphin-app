import { describe, expect, it } from "bun:test";
import { stepEffort } from "./stepEffort";

const effortAt = (currentValue?: string) => [
	{ id: "model", label: "Model", category: "model", options: [] },
	{
		id: "effort",
		label: "Effort",
		category: "thought_level",
		...(currentValue ? { currentValue } : {}),
		options: ["low", "medium", "high"].map((id) => ({ id, label: id })),
	},
];

describe("stepEffort", () => {
	it("moves one level at a time", () => {
		expect(stepEffort(effortAt("medium"), 1)?.value).toBe("high");
		expect(stepEffort(effortAt("medium"), -1)?.value).toBe("low");
	});

	it("stops at both ends", () => {
		expect(stepEffort(effortAt("high"), 1)).toBeNull();
		expect(stepEffort(effortAt("low"), -1)).toBeNull();
	});

	it("counts from high when the agent only says it is on its default", () => {
		const onDefault = [
			{
				id: "effort",
				label: "Effort",
				category: "thought_level",
				currentValue: "default",
				options: ["default", "low", "medium", "high", "max"].map((id) => ({
					id,
					label: id,
				})),
			},
		];
		expect(stepEffort(onDefault, 1)?.value).toBe("max");
		expect(stepEffort(onDefault, -1)?.value).toBe("medium");
		expect(stepEffort(effortAt(), -1)?.value).toBe("medium");
	});

	it("never steps back onto the default entry", () => {
		const [, effort] = effortAt("low");
		if (!effort) throw new Error("no effort option");
		const options = [{ id: "default", label: "Default" }, ...effort.options];
		expect(stepEffort([{ ...effort, options }], -1)).toBeNull();
	});

	it("does nothing for an agent without effort levels", () => {
		expect(stepEffort([], 1)).toBeNull();
		expect(stepEffort(undefined, -1)).toBeNull();
	});
});
