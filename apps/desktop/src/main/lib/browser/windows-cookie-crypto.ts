import { execFile } from "node:child_process";
import { createDecipheriv } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

/** Decrypts a Windows DPAPI blob for the current user. Null when it fails. */
export type DpapiUnprotect = (blob: Buffer) => Promise<Buffer | null>;

const DPAPI_KEY_PREFIX = "DPAPI";
const AES_GCM_PREFIXES = new Set(["v10", "v11"]);
/** Chrome 127+ app-bound encryption: only the browser's elevated service can decrypt it. */
const APP_BOUND_PREFIX = "v20";
const VERSION_PREFIX_LENGTH = 3;
const GCM_NONCE_LENGTH = 12;
const GCM_TAG_LENGTH = 16;
const AES_256_KEY_LENGTH = 32;
const HOST_HASH_LENGTH = 32;
/** From this `meta.version` on, Chrome prepends SHA-256(host_key) to the plaintext. */
const HOST_HASH_META_VERSION = 24;
const DPAPI_TIMEOUT_MS = 30_000;
const DPAPI_INPUT_ENV = "DOLPHIN_DPAPI_INPUT";

const DPAPI_SCRIPT = [
	"Add-Type -AssemblyName System.Security -ErrorAction SilentlyContinue",
	`$blob = [Convert]::FromBase64String($env:${DPAPI_INPUT_ENV})`,
	"[Convert]::ToBase64String([Security.Cryptography.ProtectedData]::Unprotect($blob, $null, [Security.Cryptography.DataProtectionScope]::CurrentUser))",
].join("; ");

const utf8 = new TextDecoder("utf-8", { fatal: true });

/** `Local State` sits in the user-data dir, which is the profile's parent (or the profile itself for Opera). */
export function findLocalState(profileDir: string): string | null {
	for (const dir of [profileDir, path.dirname(profileDir)]) {
		const candidate = path.join(dir, "Local State");
		if (existsSync(candidate)) return candidate;
	}
	return null;
}

/** The DPAPI blob of `os_crypt.encrypted_key`, without its "DPAPI" prefix. */
export function parseEncryptedKey(localStateJson: string): Buffer | null {
	try {
		const parsed = JSON.parse(localStateJson) as {
			os_crypt?: { encrypted_key?: unknown };
		};
		const encoded = parsed.os_crypt?.encrypted_key;
		if (typeof encoded !== "string" || encoded.length === 0) return null;
		const raw = Buffer.from(encoded, "base64");
		if (
			raw.subarray(0, DPAPI_KEY_PREFIX.length).toString() !== DPAPI_KEY_PREFIX
		)
			return null;
		const blob = raw.subarray(DPAPI_KEY_PREFIX.length);
		return blob.length > 0 ? blob : null;
	} catch {
		return null;
	}
}

function readEncryptedKey(localStatePath: string): Buffer | null {
	try {
		return parseEncryptedKey(readFileSync(localStatePath, "utf8"));
	} catch {
		return null;
	}
}

export function hasWindowsCookieKey(profileOrUserDataDir: string): boolean {
	const localState = findLocalState(profileOrUserDataDir);
	return localState !== null && readEncryptedKey(localState) !== null;
}

/** The AES-256 key that encrypts the profile's cookies, or null when DPAPI refuses it. */
export async function readWindowsCookieKey(
	localStatePath: string,
	unprotect: DpapiUnprotect = unprotectWithPowerShell,
): Promise<Buffer | null> {
	const blob = readEncryptedKey(localStatePath);
	if (!blob) return null;
	const key = await unprotect(blob);
	return key?.length === AES_256_KEY_LENGTH ? key : null;
}

/** PowerShell gets the blob through the environment, never inside the command text. */
export const unprotectWithPowerShell: DpapiUnprotect = async (blob) => {
	for (const shell of ["powershell.exe", "pwsh.exe"]) {
		try {
			const { stdout } = await execFileAsync(
				shell,
				["-NoProfile", "-NonInteractive", "-Command", DPAPI_SCRIPT],
				{
					env: { ...process.env, [DPAPI_INPUT_ENV]: blob.toString("base64") },
					timeout: DPAPI_TIMEOUT_MS,
					windowsHide: true,
				},
			);
			const decoded = Buffer.from(stdout.trim(), "base64");
			if (decoded.length > 0) return decoded;
		} catch {}
	}
	return null;
};

export function hasHostHashPrefix(metaVersion: number | null): boolean {
	return metaVersion !== null && metaVersion >= HOST_HASH_META_VERSION;
}

export function isAppBoundValue(encryptedValue: unknown): boolean {
	return (
		Buffer.isBuffer(encryptedValue) &&
		encryptedValue.subarray(0, VERSION_PREFIX_LENGTH).toString() ===
			APP_BOUND_PREFIX
	);
}

/**
 * Decrypts one Windows "v10"/"v11" value: prefix, 12-byte nonce, AES-256-GCM
 * ciphertext, 16-byte tag. Null for any other scheme or a wrong key.
 */
export function decryptWindowsCookieValue(
	encryptedValue: Buffer,
	key: Buffer,
	stripHostHash: boolean,
): string | null {
	if (!Buffer.isBuffer(encryptedValue)) return null;
	const minLength = VERSION_PREFIX_LENGTH + GCM_NONCE_LENGTH + GCM_TAG_LENGTH;
	if (encryptedValue.length < minLength) return null;
	const prefix = encryptedValue.subarray(0, VERSION_PREFIX_LENGTH).toString();
	if (!AES_GCM_PREFIXES.has(prefix)) return null;
	try {
		const nonceEnd = VERSION_PREFIX_LENGTH + GCM_NONCE_LENGTH;
		const tagStart = encryptedValue.length - GCM_TAG_LENGTH;
		const decipher = createDecipheriv(
			"aes-256-gcm",
			key,
			encryptedValue.subarray(VERSION_PREFIX_LENGTH, nonceEnd),
		);
		decipher.setAuthTag(encryptedValue.subarray(tagStart));
		const plaintext = Buffer.concat([
			decipher.update(encryptedValue.subarray(nonceEnd, tagStart)),
			decipher.final(),
		]);
		if (stripHostHash && plaintext.length < HOST_HASH_LENGTH) return null;
		return utf8.decode(
			stripHostHash ? plaintext.subarray(HOST_HASH_LENGTH) : plaintext,
		);
	} catch {
		return null;
	}
}
