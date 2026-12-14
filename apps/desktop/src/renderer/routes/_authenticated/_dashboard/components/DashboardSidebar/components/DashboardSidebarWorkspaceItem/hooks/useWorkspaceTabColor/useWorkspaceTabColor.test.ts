import { describe, expect, test } from "bun:test";
import type { WorkspaceState } from "@dolphin/panes";
import { tabColorOf } from "./useWorkspaceTabColor";

function layout(
	tabs: Array<{ id: string; color?: string }>,
	activeTabId: string | null,
): WorkspaceState<unknown> {
	return {
		version: 1,
		activeTabId,
		tabs: tabs.map((tab) => ({
			...tab,
			createdAt: 0,
			activePaneId: null,
			layout: { type: "pane", paneId: "p" },
			panes: {},
		})),
	} as unknown as WorkspaceState<unknown>;
}

describe("tabColorOf", () => {
	test("uses the active tab color", () => {
		expect(
			tabColorOf(
				layout(
					[
						{ id: "a", color: "red" },
						{ id: "b", color: "blue" },
					],
					"b",
				),
			),
		).toBe("blue");
	});

	test("falls back to the first colored tab", () => {
		expect(
			tabColorOf(layout([{ id: "a" }, { id: "b", color: "blue" }], "a")),
		).toBe("blue");
	});

	test("returns undefined without colors or tabs", () => {
		expect(tabColorOf(layout([{ id: "a" }], "a"))).toBeUndefined();
		expect(tabColorOf(null)).toBeUndefined();
	});
});
