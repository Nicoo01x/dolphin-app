export const SPEECH_SAMPLE_RATE = 16_000;
const WINDOW = SPEECH_SAMPLE_RATE / 10;

function energy(pcm: Float32Array, start: number): number {
	let sum = 0;
	for (let index = start; index < start + WINDOW; index += 1)
		sum += (pcm[index] ?? 0) ** 2;
	return sum;
}

/**
 * Cuts a recording longer than the model listens to in one go, each time at the
 * quietest tenth of a second in the last third of the piece, so words stay whole.
 */
export function splitAtPauses(
	pcm: Float32Array,
	maxSamples: number,
): Float32Array[] {
	const pieces: Float32Array[] = [];
	let start = 0;
	while (pcm.length - start > maxSamples) {
		const limit = start + maxSamples - WINDOW;
		let cut = limit;
		let quietest = Number.POSITIVE_INFINITY;
		for (
			let candidate = start + Math.floor((maxSamples * 2) / 3);
			candidate <= limit;
			candidate += WINDOW
		) {
			const level = energy(pcm, candidate);
			if (level <= quietest) {
				quietest = level;
				cut = candidate;
			}
		}
		const end = cut + WINDOW / 2;
		pieces.push(pcm.subarray(start, end));
		start = end;
	}
	pieces.push(pcm.subarray(start));
	return pieces;
}
