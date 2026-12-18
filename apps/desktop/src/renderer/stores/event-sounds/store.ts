import { CUSTOM_RINGTONE_ID, RINGTONES } from "@dolphin/shared/ringtones";
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";

/** The three moments an agent can call for your attention. */
export const EVENT_SOUND_KINDS = ["success", "error", "attention"] as const;
export type EventSoundKind = (typeof EVENT_SOUND_KINDS)[number];

export interface EventSoundsPreference {
	/** Off by default: until then every event plays the one notification sound. */
	enabled: boolean;
	sounds: Record<EventSoundKind, string>;
}

export const DEFAULT_EVENT_SOUNDS: EventSoundsPreference = {
	enabled: false,
	sounds: { success: "arcade", error: "quick", attention: "ping" },
};

/**
 * Which sound an agent lifecycle event plays: finishing is a success, failing
 * is an error, and asking for permission means it needs you. Anything else
 * (start, attach, detach) stays silent.
 */
export function eventSoundKindFor(eventType: string): EventSoundKind | null {
	switch (eventType) {
		case "Stop":
			return "success";
		case "Failed":
			return "error";
		case "PermissionRequest":
			return "attention";
		default:
			return null;
	}
}

function isKnownRingtone(id: unknown): id is string {
	return (
		typeof id === "string" &&
		(id === CUSTOM_RINGTONE_ID || RINGTONES.some((r) => r.id === id))
	);
}

export function restoreEventSounds(saved: unknown): EventSoundsPreference {
	if (typeof saved !== "object" || saved === null) return DEFAULT_EVENT_SOUNDS;
	const { enabled, sounds } = saved as Record<string, unknown>;
	const savedSounds =
		typeof sounds === "object" && sounds !== null
			? (sounds as Record<string, unknown>)
			: {};
	const restored = { ...DEFAULT_EVENT_SOUNDS.sounds };
	for (const kind of EVENT_SOUND_KINDS) {
		const id = savedSounds[kind];
		if (isKnownRingtone(id)) restored[kind] = id;
	}
	return { enabled: enabled === true, sounds: restored };
}

interface EventSoundsState extends EventSoundsPreference {
	setEnabled: (enabled: boolean) => void;
	setSound: (kind: EventSoundKind, ringtoneId: string) => void;
}

export const useEventSoundsStore = create<EventSoundsState>()(
	devtools(
		persist(
			(set) => ({
				...DEFAULT_EVENT_SOUNDS,
				setEnabled: (enabled) => set({ enabled }),
				setSound: (kind, ringtoneId) =>
					set((state) => ({ sounds: { ...state.sounds, [kind]: ringtoneId } })),
			}),
			{
				name: "dolphin-event-sounds",
				version: 1,
				partialize: (state) => ({
					enabled: state.enabled,
					sounds: state.sounds,
				}),
				merge: (saved, current) => ({
					...current,
					...restoreEventSounds(saved),
				}),
			},
		),
		{ name: "EventSoundsStore" },
	),
);

/**
 * Ringtone for a lifecycle event: the per-event sound when that setting is on,
 * otherwise the single notification sound the user picked.
 */
export function ringtoneForEvent(
	eventType: string,
	fallbackRingtoneId: string,
	preference: EventSoundsPreference = useEventSoundsStore.getState(),
): string {
	if (!preference.enabled) return fallbackRingtoneId;
	const kind = eventSoundKindFor(eventType);
	return kind ? preference.sounds[kind] : fallbackRingtoneId;
}
