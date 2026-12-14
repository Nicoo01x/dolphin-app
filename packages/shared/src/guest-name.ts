export const GUEST_NAME_MAX_LENGTH = 40;

export type GuestNameResult =
	| { ok: true; name: string }
	| { ok: false; reason: "empty" | "too-long" };

export function parseGuestName(raw: unknown): GuestNameResult {
	if (typeof raw !== "string") return { ok: false, reason: "empty" };
	const name = raw.replace(/\s+/g, " ").trim();
	if (name.length === 0) return { ok: false, reason: "empty" };
	if ([...name].length > GUEST_NAME_MAX_LENGTH) {
		return { ok: false, reason: "too-long" };
	}
	return { ok: true, name };
}
