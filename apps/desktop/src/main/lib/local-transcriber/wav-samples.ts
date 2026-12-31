/** The samples of the 16-bit mono WAV the renderer sends, from -1 to 1. */
export function wavSamples(wav: Uint8Array): Float32Array {
	const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
	const tag = (offset: number) =>
		String.fromCharCode(...wav.subarray(offset, offset + 4));
	if (wav.byteLength < 12 || tag(0) !== "RIFF" || tag(8) !== "WAVE")
		throw new Error("Not a WAV recording");
	let offset = 12;
	while (offset + 8 <= wav.byteLength) {
		const size = view.getUint32(offset + 4, true);
		if (tag(offset) === "data") {
			const start = offset + 8;
			const count = Math.floor(Math.min(size, wav.byteLength - start) / 2);
			const samples = new Float32Array(count);
			for (let index = 0; index < count; index += 1)
				samples[index] = view.getInt16(start + index * 2, true) / 32768;
			return samples;
		}
		offset += 8 + size + (size % 2);
	}
	throw new Error("The WAV recording has no audio");
}
