import { expect, test } from "bun:test";
import { encodeWav } from "renderer/routes/_authenticated/components/AgentComposer/hooks/useComposerDictation/utils/encodeWav";
import { wavSamples } from "./wav-samples";

test("reads back what the renderer encodes", () => {
	const samples = wavSamples(
		encodeWav(new Float32Array([0, 0.5, -0.5, 1]), 16_000),
	);
	expect(samples).toHaveLength(4);
	expect(samples[1]).toBeCloseTo(0.5, 3);
	expect(samples[2]).toBeCloseTo(-0.5, 3);
});

test("refuses anything that is not a WAV", () => {
	expect(() => wavSamples(new Uint8Array(20))).toThrow("Not a WAV");
});
