import { afterEach, beforeEach, expect, it } from "bun:test";
import { execFileSync } from "node:child_process";
import {
	existsSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	statSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
	PASTED_KEY_LIFETIME_MS,
	storePastedKey,
	sweepPastedKeys,
} from "./storage";

let base: string;

beforeEach(() => {
	base = mkdtempSync(join(tmpdir(), "dolphin-pasted-keys-"));
});

afterEach(() => {
	rmSync(base, { recursive: true, force: true });
});

it("keeps each key alone in a private file whose name says nothing", async () => {
	const first = await storePastedKey("first-key", base);
	const second = await storePastedKey("second-key", base);
	expect(first).not.toBe(second);
	expect(first).not.toContain("first-key");
	expect(readFileSync(first, "utf8")).toBe("first-key");
	if (process.platform !== "win32") {
		expect(statSync(first).mode & 0o777).toBe(0o600);
	}
});

it.if(process.platform === "win32")(
	"takes nothing from a parent folder every account can read",
	async () => {
		execFileSync("icacls", [base, "/grant", "*S-1-5-32-545:(OI)(CI)RX"]);
		const path = await storePastedKey("key", base);
		// One line per account: SYSTEM and the owner, by whatever name.
		for (const target of [join(base, "pasted-keys"), path]) {
			const accounts = execFileSync("icacls", [target], { encoding: "latin1" })
				.split("\n")
				.filter((line) => /:(\([A-Z,]+\))+\s*$/.test(line));
			expect(accounts).toHaveLength(2);
		}
		expect(readFileSync(path, "utf8")).toBe("key");
	},
);

it("deletes keys after a day and not before", async () => {
	const path = await storePastedKey("key", base);
	const stored = statSync(path).mtimeMs;
	await sweepPastedKeys({
		now: stored + PASTED_KEY_LIFETIME_MS - 1,
		baseDirOverride: base,
	});
	expect(existsSync(path)).toBe(true);
	await sweepPastedKeys({
		now: stored + PASTED_KEY_LIFETIME_MS,
		baseDirOverride: base,
	});
	expect(existsSync(path)).toBe(false);
});

it("has nothing to sweep before the first key", async () => {
	await sweepPastedKeys({ baseDirOverride: base });
	expect(existsSync(join(base, "pasted-keys"))).toBe(false);
});
