import { describe, expect, test } from "bun:test";
import { pickComposer } from "./pickComposer";

function composer({
	visible = true,
	dialog = false,
	recording = false,
	focusedAt = 0,
} = {}) {
	return {
		root: {
			current: {
				checkVisibility: () => visible,
				closest: () => (dialog ? {} : null),
			} as unknown as HTMLElement,
		},
		input: { current: { isDictating: () => recording } as never },
		focusedAt,
	};
}

describe("pickComposer", () => {
	test("goes to the composer used last", () => {
		const last = composer({ focusedAt: 5 });
		expect(pickComposer([composer({ focusedAt: 2 }), last, composer()])).toBe(
			last,
		);
	});

	test("skips a composer in a hidden tab, even if it was used last", () => {
		const shown = composer();
		expect(
			pickComposer([shown, composer({ visible: false, focusedAt: 9 })]),
		).toBe(shown);
	});

	test("an open dialog covers the ones behind it", () => {
		const dialog = composer({ dialog: true });
		expect(pickComposer([dialog, composer({ focusedAt: 9 })])).toBe(dialog);
	});

	test("the one recording is the one that stops", () => {
		const recording = composer({ recording: true, visible: false });
		expect(pickComposer([composer({ focusedAt: 9 }), recording])).toBe(
			recording,
		);
	});

	test("none when nothing is on screen", () => {
		expect(pickComposer([composer({ visible: false })])).toBeUndefined();
	});
});
