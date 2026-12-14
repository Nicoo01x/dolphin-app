import type { HostClient } from "@dolphin/tools";
import type { HostServiceClient } from "../host-target";

/**
 * The CLI types its client from host-service source and `@dolphin/tools` from
 * its emitted declarations, which widen a few literal types; the router is the same.
 */
export function asToolHostClient(client: HostServiceClient): HostClient {
	return client as unknown as HostClient;
}
