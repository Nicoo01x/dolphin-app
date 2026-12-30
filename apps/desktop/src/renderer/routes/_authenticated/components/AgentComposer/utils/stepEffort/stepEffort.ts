import type { SessionConfigOption } from "@dolphin/chat/protocol";

// Where agents put their own default, when they only report "default".
const USUAL_DEFAULT = "high";

/** The effort one level away, or null at the end of the ladder or without one. */
export function stepEffort(
	configOptions: readonly SessionConfigOption[] | undefined,
	delta: 1 | -1,
): { configId: string; value: string; label: string } | null {
	const effort = configOptions?.find(
		(option) => option.category === "thought_level",
	);
	if (!effort) return null;
	const levels = effort.options.filter((level) => level.id !== "default");
	const indexOf = (id: string | undefined) =>
		levels.findIndex((level) => level.id === id);
	const reported = indexOf(effort.currentValue);
	const current = reported === -1 ? indexOf(USUAL_DEFAULT) : reported;
	const next = levels[Math.max(current, 0) + delta];
	return next
		? { configId: effort.id, value: next.id, label: next.label }
		: null;
}
