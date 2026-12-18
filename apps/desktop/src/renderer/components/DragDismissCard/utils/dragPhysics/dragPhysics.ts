/** Distance from rest, in pixels, to the scale the card has there. */
const SCALE_STOPS: readonly (readonly [distance: number, scale: number])[] = [
	[0, 1],
	[220, 0.75],
	[350, 0.5],
	[500, 0.12],
];

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function scaleAt(distance: number): number {
	let from = 0;
	let fromScale = 1;
	for (const [to, toScale] of SCALE_STOPS) {
		if (distance <= to) {
			const progress = to === from ? 1 : (distance - from) / (to - from);
			return fromScale + (toScale - fromScale) * progress;
		}
		from = to;
		fromScale = toScale;
	}
	return fromScale;
}

export const opacityAt = (distance: number) =>
	1 - 0.14 * clamp01((distance - 350) / 180);

export const blurAt = (distance: number) => 3 * clamp01((distance - 220) / 280);

/** `speed` in pixels per second. */
export const shouldDismiss = (distance: number, speed: number) =>
	scaleAt(distance) <= 0.35 ||
	distance > 430 ||
	(speed > 900 && distance > 260);
