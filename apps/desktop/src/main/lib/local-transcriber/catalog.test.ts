import { describe, expect, test } from "bun:test";
import { findSpeechModel, SPEECH_MODELS, speechLanguage } from "./catalog";

describe("speech models", () => {
	test("each one is pinned to a commit and a checksum", () => {
		for (const model of SPEECH_MODELS) {
			expect(model.revision).toMatch(/^[0-9a-f]{40}$/);
			expect(model.sha256).toMatch(/^[0-9a-f]{64}$/);
			expect(model.languages).toContain("es");
		}
	});

	test("a model that detects the language is told one only when asked", () => {
		const nano = findSpeechModel("cohere-nano");
		if (!nano) throw new Error("missing");
		expect(speechLanguage(nano, undefined, "es")).toBeUndefined();
		expect(speechLanguage(nano, "es", "en")).toBe("es");
	});

	test("a model that cannot detect uses the app's language, then English", () => {
		const canary = findSpeechModel("canary-flash");
		if (!canary) throw new Error("missing");
		expect(speechLanguage(canary, undefined, "es-AR")).toBe("es");
		expect(speechLanguage(canary, "ja", "ja")).toBe("en");
	});
});
