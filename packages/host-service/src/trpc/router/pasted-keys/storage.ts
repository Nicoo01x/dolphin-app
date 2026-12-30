import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import { getAttachmentsRoot } from "../attachments/storage";

const run = promisify(execFile);

const HOUR_MS = 60 * 60 * 1000;
export const PASTED_KEY_LIFETIME_MS = 24 * HOUR_MS;
export const PASTED_KEY_SWEEP_INTERVAL_MS = HOUR_MS;

/** Beside the organization's `host.db`, out of every worktree. */
function pastedKeysRoot(baseDirOverride?: string): string {
	return join(dirname(getAttachmentsRoot(baseDirOverride)), "pasted-keys");
}

const OWNER_SID = "*S-1-3-4";
const SYSTEM_SID = "*S-1-5-18";

/**
 * Windows ignores file modes and a folder takes its parent's permissions,
 * which outside a user profile let every account read it.
 */
async function createPrivateFolder(path: string): Promise<void> {
	const created = await mkdir(path, { recursive: true, mode: 0o700 });
	if (!created || process.platform !== "win32") return;
	try {
		await run(
			join(process.env.SystemRoot ?? "C:\\Windows", "System32", "icacls.exe"),
			[
				path,
				"/inheritance:r",
				"/grant:r",
				`${OWNER_SID}:(OI)(CI)F`,
				`${SYSTEM_SID}:(OI)(CI)F`,
			],
			{ windowsHide: true },
		);
	} catch (error) {
		// Not left behind, or the next key would trust it.
		await rm(path, { recursive: true, force: true });
		throw error;
	}
}

export async function storePastedKey(
	value: string,
	baseDirOverride?: string,
): Promise<string> {
	const root = pastedKeysRoot(baseDirOverride);
	await createPrivateFolder(root);
	const path = join(root, randomUUID());
	await writeFile(path, value, { mode: 0o600, flag: "wx" });
	return path;
}

/** Deletes keys older than a day; the agent has long since used them. */
export async function sweepPastedKeys({
	now = Date.now(),
	baseDirOverride,
}: {
	now?: number;
	baseDirOverride?: string;
} = {}): Promise<void> {
	const root = pastedKeysRoot(baseDirOverride);
	const entries = await readdir(root).catch(() => [] as string[]);
	await Promise.all(
		entries.map(async (entry) => {
			const path = join(root, entry);
			const file = await stat(path).catch(() => null);
			if (file && now - file.mtimeMs >= PASTED_KEY_LIFETIME_MS) {
				await rm(path, { force: true });
			}
		}),
	);
}
