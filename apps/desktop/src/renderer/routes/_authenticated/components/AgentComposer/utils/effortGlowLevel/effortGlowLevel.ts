import type { SessionConfigOption } from "@dolphin/chat/protocol";

export type EffortGlowLevel = 0 | 1 | 2 | 3;

const GLOW_BY_EFFORT: Readonly<Record<string, EffortGlowLevel>> = {
	high: 1,
	xhigh: 2,
	max: 3,
};

/** Some agents name an effort after its model, as in `claude-opus-5-5-xhigh`. */
const EFFORT_SUFFIX = /(?:^|[-_])(xhigh|max|high)$/;

export function effortGlowLevel(
	configOptions: readonly SessionConfigOption[] | undefined,
): EffortGlowLevel {
	const effort = configOptions?.find(
		(option) => option.category === "thought_level",
	);
	const level = effort?.currentValue?.toLowerCase().match(EFFORT_SUFFIX)?.[1];
	return level ? (GLOW_BY_EFFORT[level] ?? 0) : 0;
}
