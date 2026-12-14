import { describe, expect, it } from "bun:test";
import {
	CHAT_BACKDROP_VEIL_MAX,
	CHAT_BACKDROP_VEIL_MIN,
	DEFAULT_CHAT_BACKDROP,
	migrateChatBackdrop,
	restoreChatBackdrop,
} from "./store";

describe("restoreChatBackdrop", () => {
	it("starts with no painting when nothing is saved", () => {
		expect(restoreChatBackdrop(undefined)).toEqual(DEFAULT_CHAT_BACKDROP);
	});

	it("keeps an explicit choice of no painting", () => {
		expect(restoreChatBackdrop({ backdropId: null, veil: 0.9 })).toEqual({
			backdropId: null,
			veil: 0.9,
		});
	});

	it("keeps the veil inside the slider range", () => {
		expect(restoreChatBackdrop({ backdropId: "lago", veil: 0 }).veil).toBe(
			CHAT_BACKDROP_VEIL_MIN,
		);
		expect(restoreChatBackdrop({ backdropId: "lago", veil: 4 }).veil).toBe(
			CHAT_BACKDROP_VEIL_MAX,
		);
	});

	it("drops values of the wrong type", () => {
		expect(restoreChatBackdrop({ backdropId: 3, veil: "x" })).toEqual(
			DEFAULT_CHAT_BACKDROP,
		);
	});
});

describe("migrateChatBackdrop", () => {
	it("takes away the painting that version 0 set by default", () => {
		expect(migrateChatBackdrop({ backdropId: "sierra", veil: 0.8 }, 0)).toEqual(
			{ backdropId: null, veil: CHAT_BACKDROP_VEIL_MIN },
		);
	});

	it("keeps a painting that was chosen before the change", () => {
		expect(
			migrateChatBackdrop({ backdropId: "lago", veil: 0.9 }, 0).backdropId,
		).toBe("lago");
	});

	it("keeps a painting chosen after the change", () => {
		expect(
			migrateChatBackdrop({ backdropId: "lago", veil: 0.9 }, 1).backdropId,
		).toBe("lago");
	});
});
