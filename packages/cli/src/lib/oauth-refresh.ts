import {
	REFRESH_TIMINGS,
	type RefreshedConfig,
	refreshLockPath,
	refreshStoredAuth as refreshSharedConfig,
} from "@dolphin/shared/oauth-refresh";
import { refreshAccessToken } from "./auth";
import {
	type DolphinConfig,
	getDolphinConfigPath,
	readConfig,
	writeConfig,
} from "./config";

export {
	isAuthFresh,
	RefreshInProgressError,
	ServerUnreachableError,
	SessionExpiredError,
} from "@dolphin/shared/oauth-refresh";

export function refreshStoredAuth(): Promise<RefreshedConfig<DolphinConfig>> {
	return refreshSharedConfig<DolphinConfig>({
		refresh: refreshAccessToken,
		readConfig,
		writeConfig: (config) => writeConfig(config),
		lockPath: refreshLockPath(getDolphinConfigPath()),
		...REFRESH_TIMINGS,
		now: () => Date.now(),
		sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
	});
}
