import { CANONICAL_URLS } from "@dolphin/shared/constants";
import { readPublicEnv } from "@dolphin/shared/public-env";

/**
 * Where this CLI points. Production is the default; a dev build is pointed
 * elsewhere by setting these when it runs, never by baking them in — a binary
 * that ignored the variable is what made a production key look invalid when
 * the desktop's bundled CLI checked it against a local stack. `DOLPHIN_VERSION`
 * stays baked: it is this build's identity, not an address.
 */

const DEFAULT_API_URL = "https://api.odolphin.tech";
const DEFAULT_WEB_URL = "https://app.odolphin.tech";

export function readApiEnv(name: "API_KEY" | "API_URL"): string | undefined {
	return readPublicEnv(name);
}

// A box's terminals get no DOLPHIN_API_URL, and its firewall adds the box
// credential only for the API host the server runs on, which is the canonical one.
function defaultApiUrl(): string {
	return readPublicEnv("SANDBOX_WORKSPACE_ID")
		? CANONICAL_URLS.API
		: DEFAULT_API_URL;
}

export const env = {
	RELAY_URL: process.env.RELAY_URL || "https://relay.odolphin.tech",
	REALTIME_URL: process.env.REALTIME_URL || "https://realtime.odolphin.tech",
	DOLPHIN_API_URL: readApiEnv("API_URL") || defaultApiUrl(),
	DOLPHIN_WEB_URL: process.env.DOLPHIN_WEB_URL || DEFAULT_WEB_URL,
	VERSION: process.env.DOLPHIN_VERSION || "0.0.0-dev",
};

/**
 * True for the CLI compiled into the desktop app bundle (baked at build time
 * by apps/desktop/scripts/build-bundled-cli.ts). The bundled CLI ships without
 * dolphin-host and lives inside the signed .app, so it can neither run the
 * host service standalone nor update itself in place.
 */
export function isDesktopBundled(): boolean {
	return process.env.DOLPHIN_CLI_CHANNEL === "desktop-bundled";
}
