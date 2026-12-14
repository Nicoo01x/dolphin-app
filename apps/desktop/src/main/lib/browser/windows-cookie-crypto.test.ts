import { afterEach, describe, expect, it } from "bun:test";
import { createCipheriv, createHash, randomBytes } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
	decryptWindowsCookieValue,
	findLocalState,
	hasHostHashPrefix,
	hasWindowsCookieKey,
	isAppBoundValue,
	parseEncryptedKey,
	readWindowsCookieKey,
} from "./windows-cookie-crypto";

const KEY = Buffer.alloc(32, 7);
const NONCE = Buffer.from("0123456789ab");

function encryptWindowsV10(
	plaintext: string,
	key: Buffer,
	opts: { hostHash?: string; prefix?: string } = {},
): Buffer {
	const body = Buffer.concat([
		opts.hostHash
			? createHash("sha256").update(opts.hostHash).digest()
			: Buffer.alloc(0),
		Buffer.from(plaintext, "utf8"),
	]);
	const cipher = createCipheriv("aes-256-gcm", key, NONCE);
	const ciphertext = Buffer.concat([cipher.update(body), cipher.final()]);
	return Buffer.concat([
		Buffer.from(opts.prefix ?? "v10"),
		NONCE,
		ciphertext,
		cipher.getAuthTag(),
	]);
}

function localStateJson(encryptedKey: unknown): string {
	return JSON.stringify({
		os_crypt: { encrypted_key: encryptedKey },
		profile: { info_cache: { Default: { name: "Personal" } } },
	});
}

const dpapiBlob = Buffer.from("fake-dpapi-blob");
const encodedKey = Buffer.concat([Buffer.from("DPAPI"), dpapiBlob]).toString(
	"base64",
);

const tempDirs: string[] = [];
function makeUserDataDir(localState?: string): string {
	const dir = mkdtempSync(path.join(tmpdir(), "windows-cookie-crypto-test-"));
	tempDirs.push(dir);
	if (localState !== undefined)
		writeFileSync(path.join(dir, "Local State"), localState);
	return dir;
}

afterEach(() => {
	while (tempDirs.length > 0) {
		rmSync(tempDirs.pop() as string, { recursive: true, force: true });
	}
});

describe("decryptWindowsCookieValue", () => {
	it("decrypts a v10 AES-256-GCM value", () => {
		const enc = encryptWindowsV10("session-token", KEY);
		expect(decryptWindowsCookieValue(enc, KEY, false)).toBe("session-token");
	});

	it("decrypts a v11 value the same way", () => {
		const enc = encryptWindowsV10("eleven", KEY, { prefix: "v11" });
		expect(decryptWindowsCookieValue(enc, KEY, false)).toBe("eleven");
	});

	it("strips the 32-byte host hash only when asked", () => {
		const enc = encryptWindowsV10("value", KEY, { hostHash: ".example.com" });
		expect(decryptWindowsCookieValue(enc, KEY, true)).toBe("value");
		expect(decryptWindowsCookieValue(enc, KEY, false)).toBeNull();
	});

	it("returns null with the wrong key or a tampered tag", () => {
		const enc = encryptWindowsV10("secret", KEY);
		expect(decryptWindowsCookieValue(enc, randomBytes(32), false)).toBeNull();
		const tampered = Buffer.from(enc);
		tampered[tampered.length - 1] ^= 1;
		expect(decryptWindowsCookieValue(tampered, KEY, false)).toBeNull();
	});

	it("returns null for app-bound v20 values and text rows", () => {
		const v20 = encryptWindowsV10("bound", KEY, { prefix: "v20" });
		expect(decryptWindowsCookieValue(v20, KEY, false)).toBeNull();
		expect(
			decryptWindowsCookieValue("v10text" as unknown as Buffer, KEY, false),
		).toBeNull();
	});
});

describe("isAppBoundValue", () => {
	it("recognizes only v20 buffers", () => {
		expect(isAppBoundValue(Buffer.from("v20abc"))).toBe(true);
		expect(isAppBoundValue(Buffer.from("v10abc"))).toBe(false);
		expect(isAppBoundValue("v20abc")).toBe(false);
	});
});

describe("hasHostHashPrefix", () => {
	it("starts at meta version 24", () => {
		expect(hasHostHashPrefix(23)).toBe(false);
		expect(hasHostHashPrefix(24)).toBe(true);
		expect(hasHostHashPrefix(null)).toBe(false);
	});
});

describe("parseEncryptedKey", () => {
	it("returns the DPAPI blob without its prefix", () => {
		expect(parseEncryptedKey(localStateJson(encodedKey))).toEqual(dpapiBlob);
	});

	it("returns null for a missing key, a wrong prefix, or bad JSON", () => {
		expect(parseEncryptedKey(JSON.stringify({}))).toBeNull();
		expect(
			parseEncryptedKey(
				localStateJson(Buffer.from("XXXXXblob").toString("base64")),
			),
		).toBeNull();
		expect(parseEncryptedKey("{not json")).toBeNull();
	});
});

describe("findLocalState", () => {
	it("finds Local State in the profile's parent or in the profile itself", () => {
		const userDataDir = makeUserDataDir(localStateJson(encodedKey));
		const profileDir = path.join(userDataDir, "Profile 1");
		mkdirSync(profileDir);
		const expected = path.join(userDataDir, "Local State");
		expect(findLocalState(profileDir)).toBe(expected);
		expect(findLocalState(userDataDir)).toBe(expected);
		expect(findLocalState(makeUserDataDir())).toBeNull();
	});
});

describe("hasWindowsCookieKey", () => {
	it("is true only when Local State holds a DPAPI key", () => {
		expect(
			hasWindowsCookieKey(makeUserDataDir(localStateJson(encodedKey))),
		).toBe(true);
		expect(hasWindowsCookieKey(makeUserDataDir("{}"))).toBe(false);
		expect(hasWindowsCookieKey(makeUserDataDir())).toBe(false);
	});
});

describe("readWindowsCookieKey", () => {
	it("passes the blob to DPAPI and returns the 32-byte key", async () => {
		const userDataDir = makeUserDataDir(localStateJson(encodedKey));
		const seen: Buffer[] = [];
		const key = await readWindowsCookieKey(
			path.join(userDataDir, "Local State"),
			async (blob) => {
				seen.push(blob);
				return KEY;
			},
		);
		expect(seen).toEqual([dpapiBlob]);
		expect(key).toEqual(KEY);
	});

	it("returns null when DPAPI refuses or returns a wrong-size key", async () => {
		const localState = path.join(
			makeUserDataDir(localStateJson(encodedKey)),
			"Local State",
		);
		expect(await readWindowsCookieKey(localState, async () => null)).toBeNull();
		expect(
			await readWindowsCookieKey(localState, async () => Buffer.alloc(16)),
		).toBeNull();
	});
});
