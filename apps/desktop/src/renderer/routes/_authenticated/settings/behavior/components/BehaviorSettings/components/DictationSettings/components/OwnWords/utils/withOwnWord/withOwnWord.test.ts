import { expect, test } from "bun:test";
import { withOwnWord } from "./withOwnWord";

test("splits what a word is heard as on commas", () => {
	expect(withOwnWord([], " Tramitito ", "tramitito, trámite tito,")).toEqual([
		{ word: "Tramitito", soundsLike: ["tramitito", "trámite tito"] },
	]);
});

test("adding a word again updates it instead of repeating it", () => {
	const words = [
		{ word: "dolphin", soundsLike: ["dolfin"] },
		{ word: "Vercel", soundsLike: [] },
	];
	expect(withOwnWord(words, "Dolphin", "Dolfin, golfin")).toEqual([
		{ word: "Dolphin", soundsLike: ["dolfin", "golfin"] },
		{ word: "Vercel", soundsLike: [] },
	]);
});
