import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { env } from "@/env";
import { useTRPC } from "@/trpc/react";
import { computerUrl } from "../../utils/hostClient";

export type Computer = {
	id: string;
	name: string;
	online: boolean;
	url: string;
};

const POLL_MS = 5_000;
/** The API reports a computer offline when the relay is merely slow, so one bad read is not enough. */
const OFFLINE_GRACE_MS = 15_000;

/** The computers this person can reach, online ones first. Polled so a new one appears by itself. */
export function useComputers(organizationId: string | null) {
	const trpc = useTRPC();
	const relay = useQuery(
		trpc.host.relayEndpoint.queryOptions(undefined, { staleTime: Infinity }),
	);
	const hosts = useQuery(
		trpc.host.list.queryOptions(
			{ organizationId: organizationId ?? "" },
			{ enabled: organizationId !== null, refetchInterval: POLL_MS },
		),
	);
	const relayUrl =
		relay.data?.url ?? (relay.isError ? env.NEXT_PUBLIC_RELAY_URL : null);

	const { data, dataUpdatedAt } = hosts;
	const [seenOnline, setSeenOnline] = useState<Record<string, number>>({});
	useEffect(() => {
		const online = data?.filter((host) => host.online) ?? [];
		if (online.length === 0) return;
		setSeenOnline((current) => ({
			...current,
			...Object.fromEntries(online.map((host) => [host.id, dataUpdatedAt])),
		}));
	}, [data, dataUpdatedAt]);

	const computers = useMemo<Computer[] | null>(() => {
		if (organizationId === null) return [];
		if (!data || !relayUrl) return null;
		return data
			.map((host) => ({
				id: host.id,
				name: host.name,
				online:
					host.online ||
					dataUpdatedAt - (seenOnline[host.id] ?? 0) < OFFLINE_GRACE_MS,
				url: computerUrl(relayUrl, organizationId, host.id),
			}))
			.sort(
				(a, b) =>
					Number(b.online) - Number(a.online) || a.name.localeCompare(b.name),
			);
	}, [data, dataUpdatedAt, seenOnline, relayUrl, organizationId]);

	return {
		computers,
		failed: hosts.isError && !hosts.data,
		retry: () => void hosts.refetch(),
	};
}
