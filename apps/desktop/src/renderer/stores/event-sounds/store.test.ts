import { describe, expect, test } from "bun:test";
import {
	DEFAULT_EVENT_SOUNDS,
	eventSoundKindFor,
	restoreEventSounds,
	ringtoneForEvent,
} from "./store";

describe("event sounds", () => {
	test("maps lifecycle events to the three kinds", () => {
		expect(eventSoundKindFor("Stop")).toBe("success");
		expect(eventSoundKindFor("Failed")).toBe("error");
		expect(eventSoundKindFor("PermissionRequest")).toBe("attention");
		expect(eventSoundKindFor("Start")).toBeNull();
		expect(eventSoundKindFor("Attached")).toBeNull();
	});

	test("plays the single notification sound while the setting is off", () => {
		expect(ringtoneForEvent("Failed", "edm", DEFAULT_EVENT_SOUNDS)).toBe("edm");
	});

	test("plays a different sound per event once it is on", () => {
		const on = { ...DEFAULT_EVENT_SOUNDS, enabled: true };
		expect(ringtoneForEvent("Stop", "edm", on)).toBe("arcade");
		expect(ringtoneForEvent("Failed", "edm", on)).toBe("quick");
		expect(ringtoneForEvent("PermissionRequest", "edm", on)).toBe("ping");
	});

	test("restores saved choices and drops unknown sounds", () => {
		expect(
			restoreEventSounds({
				enabled: true,
				sounds: { success: "edm", error: "gone", attention: 3 },
			}),
		).toEqual({
			enabled: true,
			sounds: { success: "edm", error: "quick", attention: "ping" },
		});
		expect(restoreEventSounds(null)).toEqual(DEFAULT_EVENT_SOUNDS);
	});
});
