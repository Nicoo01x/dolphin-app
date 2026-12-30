import { describe, expect, it } from "bun:test";
import {
	keyChip,
	keyReference,
	sentKeyChip,
	splitPastedKeys,
	withoutKeyPaths,
} from "./pastedKey";

// Built at run time so secret scanners don't flag a made-up key.
const random = (length: number) =>
	"aB3dEFgh1JkLmN0pQrStUvWxYz".repeat(12).slice(0, length);
const GITHUB = `ghp_${random(36)}`;
const GROQ = `gsk_${random(52)}`;

describe("splitPastedKeys", () => {
	it("names a bare key by its shape", () => {
		expect(splitPastedKeys(` ${GITHUB}\n`)).toEqual([
			{ name: "GITHUB_TOKEN", value: GITHUB },
		]);
	});

	it("keeps the name of an assignment", () => {
		expect(splitPastedKeys(`export DEPLOY_TOKEN="${GITHUB}" # ci`)).toEqual([
			{ name: "DEPLOY_TOKEN", value: GITHUB },
			" # ci",
		]);
	});

	it("takes a key out of a sentence, a JSON value and an address", () => {
		const key = { name: "GITHUB_TOKEN", value: GITHUB };
		expect(splitPastedKeys(`Use ${GITHUB}. Then push`)).toEqual([
			"Use ",
			key,
			". Then push",
		]);
		expect(splitPastedKeys(`Use this: MY_KEY=${GITHUB}, ok?`)).toEqual([
			"Use this: ",
			{ name: "MY_KEY", value: GITHUB },
			", ok?",
		]);
		expect(splitPastedKeys(`{"token": "${GITHUB}"}`)).toEqual([
			'{"token": "',
			key,
			'"}',
		]);
		expect(splitPastedKeys(`https://x.example/?t=${GITHUB}&a=1`)).toEqual([
			"https://x.example/?t=",
			key,
			"&a=1",
		]);
	});

	it("reads a long paste quickly", () => {
		const started = performance.now();
		expect(splitPastedKeys("a_b ".repeat(250_000))).toBeNull();
		expect(splitPastedKeys("a".repeat(1_000_000))).toBeNull();
		expect(performance.now() - started).toBeLessThan(1000);
	});

	it("takes only the keys out of a pasted .env", () => {
		expect(
			splitPastedKeys(`PORT=3000\r\nA=${GITHUB}\r\nB=${GROQ}\r\nDEBUG=1`),
		).toEqual([
			"PORT=3000\n",
			{ name: "A", value: GITHUB },
			"\n",
			{ name: "B", value: GROQ },
			"\nDEBUG=1",
		]);
	});

	it("leaves public variables and look-alikes as text", () => {
		for (const text of [
			`VITE_KEY=${GITHUB}`,
			`ghp_${"camelCaseNamesAreNotSecretKeysAtAll".padEnd(36, "x")}`,
			"PORT=3000",
			"",
		]) {
			expect(splitPastedKeys(text)).toBeNull();
		}
	});
});

it("cuts key references down to their names", () => {
	const text = `Use ${keyReference("A_KEY", "C:\\keys\\1")} and ${keyReference("B_KEY", "/k/2")}.`;
	expect(withoutKeyPaths(text)).toBe("Use `A_KEY` and `B_KEY`.");
	expect(withoutKeyPaths("plain (saved in `x`)")).toBe("plain (saved in `x`)");
});

it("draws a sent key reference as its chip, and nothing else", () => {
	const sent = keyReference("A_KEY", "/k/1");
	expect(sentKeyChip(sent)).toMatchObject({ label: "A_KEY", serialized: sent });
	expect(sentKeyChip("`A_KEY`")).toBeNull();
	expect(sentKeyChip("src/a.ts")).toBeNull();
});

it("never puts the key in the chip", () => {
	const chip = keyChip("GITHUB_TOKEN", "id-1", "Kept out of the message");
	expect(JSON.stringify(chip)).not.toContain(GITHUB);
	expect(chip.serialized).toBe("{{GITHUB_TOKEN:id-1}}");
});
