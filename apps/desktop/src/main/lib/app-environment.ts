import { chmodSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import {
	defaultAppHomeDir,
	resolveUserHomeDir,
} from "@dolphin/agent-setup/paths";
import { publicEnvPair, readPublicEnv } from "@dolphin/shared/public-env";
import { getWorkspaceName } from "shared/env.shared";

const workspace = getWorkspaceName();
if (workspace && !readPublicEnv("HOME_DIR")?.trim()) {
	Object.assign(
		process.env,
		publicEnvPair(
			"HOME_DIR",
			join(resolveUserHomeDir(), `.dolphin-${workspace}`),
		),
	);
}
const appHomeDir = readPublicEnv("HOME_DIR")?.trim() || defaultAppHomeDir();
Object.assign(process.env, publicEnvPair("HOME_DIR", appHomeDir));

export const DOLPHIN_HOME_DIR = appHomeDir;

export const DOLPHIN_HOME_DIR_MODE = 0o700;
export const DOLPHIN_SENSITIVE_FILE_MODE = 0o600;

export function ensureDolphinHomeDirExists(): void {
	if (!existsSync(DOLPHIN_HOME_DIR)) {
		mkdirSync(DOLPHIN_HOME_DIR, {
			recursive: true,
			mode: DOLPHIN_HOME_DIR_MODE,
		});
	}

	// Best-effort repair if the directory already existed with weak permissions.
	try {
		chmodSync(DOLPHIN_HOME_DIR, DOLPHIN_HOME_DIR_MODE);
	} catch (error) {
		console.warn(
			"[app-environment] Failed to chmod Dolphin home dir (best-effort):",
			DOLPHIN_HOME_DIR,
			error,
		);
	}
}

// For lowdb - use our own path instead of app.getPath("userData")
export const APP_STATE_PATH = join(DOLPHIN_HOME_DIR, "app-state.json");

// Window geometry state (separate from UI state - main process only, sync I/O)
export const WINDOW_STATE_PATH = join(DOLPHIN_HOME_DIR, "window-state.json");
