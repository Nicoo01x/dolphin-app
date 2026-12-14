import { CLIError } from "@dolphin/cli-framework";
import { getHostId } from "@dolphin/shared/host-info";
import type { CliContext } from "../../lib/command";
import {
	type HostServiceClient,
	type HostWsEndpoint,
	resolveHostTarget,
} from "../../lib/host-target";

/**
 * Resolve a host-service client (and its WS endpoint) for a workspace's host.
 * Shared by every `dolphin browser` leaf.
 */
export async function resolveBrowserTarget(
	ctx: CliContext,
	options: { host?: string | null },
): Promise<{ client: HostServiceClient; hostId: string; ws: HostWsEndpoint }> {
	const organizationId = ctx.config.organizationId;
	if (!organizationId) {
		throw new CLIError("No active organization", "Run: dolphin auth login");
	}
	const hostId = options.host ?? getHostId();
	const target = await resolveHostTarget({
		requestedHostId: hostId,
		organizationId,
		userJwt: ctx.bearer,
		api: ctx.api,
	});
	return { client: target.client, hostId, ws: target.ws };
}
