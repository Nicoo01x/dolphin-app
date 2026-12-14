import { describe, expect, test } from "bun:test";
import {
	buildDesignModeScript,
	buildDesignModeUnpickScript,
} from "./design-mode-script";

describe("buildDesignModeScript", () => {
	test("arm script emits every payload field the clamp expects", () => {
		const arm = buildDesignModeScript("arm");
		// Fields silently dropped here reach the renderer as null forever —
		// reactProps shipped dead once because extractPayload never emitted it.
		for (const field of [
			"reactComponents: react.reactComponents",
			"reactProps: react.reactProps",
			"sourceFile: react.sourceFile",
			"htmlSnippet:",
			"computedStyles:",
			"rectViewport:",
		]) {
			expect(arm).toContain(field);
		}
	});

	test("awaitClick resolves the cancellation marker main classifies", () => {
		expect(buildDesignModeScript("awaitClick")).toContain(
			"__dolphinDesignCancelled: true",
		);
	});

	test("awaitClick resolves the pick markers main classifies", () => {
		const awaitClick = buildDesignModeScript("awaitClick");
		for (const marker of [
			"__dolphinDesignPick:",
			"__dolphinDesignUnpicked:",
			"__dolphinDesignStopped: true",
		]) {
			expect(awaitClick).toContain(marker);
		}
	});

	test("unpick script only interpolates an integer id", () => {
		expect(buildDesignModeUnpickScript(4)).toContain("design.unpick(4)");
		expect(buildDesignModeUnpickScript(Number.NaN)).toContain(
			"design.unpick(-1)",
		);
	});
});
