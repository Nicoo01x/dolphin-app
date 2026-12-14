import { useQuery } from "@tanstack/react-query";
import { getHostServiceClientByUrl } from "renderer/lib/host-service-client";

type InstallState = { configId: string; installed: boolean };

function byConfigId(states: InstallState[]): ReadonlyMap<string, boolean> {
	return new Map(states.map((state) => [state.configId, state.installed]));
}

/**
 * Which of a host's agents have their program on that machine, keyed by agent
 * config id. Undefined while unknown, and for a host too old to tell.
 */
export function useInstalledAgents(
	hostUrl: string | null,
): ReadonlyMap<string, boolean> | undefined {
	const { data } = useQuery({
		queryKey: ["host-agents-installed", hostUrl],
		queryFn: () => {
			if (!hostUrl) return [];
			return getHostServiceClientByUrl(hostUrl).agents.installed.query();
		},
		enabled: !!hostUrl,
		staleTime: 60_000,
		refetchOnWindowFocus: "always",
		retry: false,
		select: byConfigId,
	});
	return data;
}
