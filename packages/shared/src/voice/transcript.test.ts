import { describe, expect, test } from "bun:test";
import { applyDictionary, removeFillers } from "./transcript";

describe("removeFillers", () => {
	test.each([
		[
			"Eh, quiero que agregues un botón en Tramitito, este, y que se abra.",
			"Quiero que agregues un botón en Tramitito, y que se abra.",
		],
		["Um, I think we we should, uh, ship it.", "I think we should, ship it."],
		[
			"Corré las las pruebas. Ehm, después avisame.",
			"Corré las pruebas. Después avisame.",
		],
		["Mmm... no sé.", "No sé."],
		["¿Eh, lo cambiaste?", "¿Lo cambiaste?"],
		["eh abrí el .env y corré git add .", "Abrí el .env y corré git add ."],
		["Listo, eh. Seguí con bun test", "Listo. Seguí con bun test"],
		["eh package.json está roto", "package.json está roto"],
		["Esto (eh, creo) anda uh", "Esto (creo) anda"],
		["Uno.\nEh, dos", "Uno.\nDos"],
		["eh", ""],
	])("cleans %p", (spoken, written) => {
		expect(removeFillers(spoken)).toBe(written);
	});

	test.each([
		"Mové este botón y este otro.",
		"Vai em um lugar.",
		"Dejá 5 mm de margen.",
		"Está muy muy lento, no no lo toques.",
		"abrí package.json, después corré bun test",
		"Usá la versión 2.0.23... y listo.",
		"abrí el .env",
		"git add .",
		".gitignore no se toca",
		"El eje x y y, de la a a la z.",
		"No ese. Este, en cambio, sirve.",
		"Mirá hm.md y eh.ts",
	])("leaves %p alone", (text) => {
		expect(removeFillers(text)).toBe(text);
	});
});

describe("applyDictionary", () => {
	const dictionary = [
		{ word: "Dolphin", soundsLike: ["dol fin", "delfin"] },
		{ word: "Tramitito", soundsLike: [] },
		{ word: "Dolphin Cloud", soundsLike: [] },
	];

	test("writes the word its own way, ignoring case and accents", () => {
		expect(
			applyDictionary("Abrí delfín, dol-fin y tramitito.", dictionary),
		).toBe("Abrí Dolphin, Dolphin y Tramitito.");
	});

	test("catches a name written the way it sounds", () => {
		const names = ["Dolphin", "Vercel", "Supabase", "Vi"].map((word) => ({
			word,
			soundsLike: [],
		}));
		expect(applyDictionary("Dolfín, bercel y supavase", names)).toBe(
			"Dolphin, Vercel y Supabase",
		);
		expect(applyDictionary("bi casa delfines", names)).toBe("bi casa delfines");
	});

	test("the longest entry wins", () => {
		expect(applyDictionary("en dolphin cloud", dictionary)).toBe(
			"en Dolphin Cloud",
		);
	});

	test("only whole words, and never across punctuation", () => {
		expect(applyDictionary("delfines. Dol. Fin", dictionary)).toBe(
			"delfines. Dol. Fin",
		);
	});

	test("an empty dictionary changes nothing", () => {
		expect(applyDictionary("hola", [])).toBe("hola");
		expect(applyDictionary("hola", [{ word: " ", soundsLike: [""] }])).toBe(
			"hola",
		);
	});
});
