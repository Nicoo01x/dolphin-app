import path from "node:path";
import { readPublicEnv } from "@dolphin/shared/public-env";
import { getBinDir } from "./paths";

/**
 * The managed shim rather than a bare `dolphin`: the agent runs this in its own
 * environment, which need not carry our bin dir on PATH. Absent on a cloud box —
 * the firewall adds a credential there and the CLI's own bearer is empty, so a
 * helper would print `Bearer ` and fail every call.
 */
export function mcpHeadersHelperCommand(): string | undefined {
	if (readPublicEnv("SANDBOX_WORKSPACE_ID")) return undefined;
	return `${path.join(getBinDir(), "dolphin")} auth mcp-headers`;
}
