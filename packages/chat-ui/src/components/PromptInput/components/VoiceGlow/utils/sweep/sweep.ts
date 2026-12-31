/**
 * The arc of light that crosses the window when the words arrive. Heights are
 * parts of the window, from its bottom edge.
 */
export const SWEEP = {
	from: -0.12,
	to: 1.34,
	seconds: 0.66,
	/** How much lower the arc is at the sides of the window. */
	sag: 0.16,
	/** Half the thickness of the light. */
	spread: 0.125,
};

/** Seconds from the start of the sweep until the arc is over an element. */
export function sweepReaches(
	{ top, bottom }: Pick<DOMRect, "top" | "bottom">,
	windowHeight: number,
): number {
	const height = 1 - (top + bottom) / 2 / Math.max(1, windowHeight);
	const progress = (height - SWEEP.from) / (SWEEP.to - SWEEP.from);
	return Math.min(1, Math.max(0, progress)) * SWEEP.seconds;
}
