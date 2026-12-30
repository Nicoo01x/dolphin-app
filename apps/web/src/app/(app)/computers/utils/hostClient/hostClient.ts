// AppRouter comes from the host service's generated dist-types, like mobile.
import type { AppRouter } from "@dolphin/host-service/router";
import { buildHostRoutingKey } from "@dolphin/shared/host-routing";
import { createTRPCClient, httpLink, type TRPCClient } from "@trpc/client";
import type { inferRouterOutputs } from "@trpc/server";
import superjson from "superjson";
import { getAuthToken } from "@/trpc/auth-token";

export type HostClient = TRPCClient<AppRouter>;

type RouterOutputs = inferRouterOutputs<AppRouter>;
export type HostWorkspace = RouterOutputs["workspace"]["list"][number];

const REQUEST_DEADLINE_MS = 30_000;
const clients = new Map<string, HostClient>();

/** The address the relay answers for one computer in one organization. */
export function computerUrl(
	relayUrl: string,
	organizationId: string,
	machineId: string,
): string {
	return `${relayUrl.replace(/\/$/, "")}/hosts/${buildHostRoutingKey(organizationId, machineId)}`;
}

export async function hostAuthHeaders(): Promise<Record<string, string>> {
	return { Authorization: `Bearer ${await getAuthToken()}` };
}

/** Without a deadline, a computer that falls asleep mid-request hangs the page. */
export const deadlineFetch: typeof fetch = Object.assign(
	(input: RequestInfo | URL, init?: RequestInit) => {
		const deadline = AbortSignal.timeout(REQUEST_DEADLINE_MS);
		return fetch(input, {
			...init,
			signal: init?.signal
				? AbortSignal.any([init.signal, deadline])
				: deadline,
		});
	},
	{ preconnect: () => {} },
);

export function getHostClient(hostUrl: string): HostClient {
	const cached = clients.get(hostUrl);
	if (cached) return cached;
	const client = createTRPCClient<AppRouter>({
		links: [
			httpLink({
				url: `${hostUrl}/trpc`,
				transformer: superjson,
				fetch: deadlineFetch,
				headers: hostAuthHeaders,
			}),
		],
	});
	clients.set(hostUrl, client);
	return client;
}
