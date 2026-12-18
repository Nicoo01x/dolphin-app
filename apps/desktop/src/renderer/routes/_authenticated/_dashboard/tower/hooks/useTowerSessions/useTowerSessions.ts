import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { deriveTerminalAgentStatus } from "renderer/hooks/host-service/useTerminalAgentStatuses";
import { getHostServiceClientByUrl } from "renderer/lib/host-service-client";
import { hostQueryFn } from "renderer/lib/hostQueryFn";
import { useLocalHostService } from "renderer/routes/_authenticated/providers/LocalHostServiceProvider";
import { useNotificationStore } from "renderer/stores/notifications";
import type { PaneStatus } from "shared/tabs-types";
import { sortForTower, towerBucketFor } from "../../utils/towerBuckets";

/** How often the open Tower re-reads the running agents. */
const TOWER_REFRESH_MS = 5_000;
/** The rail badge alone is mounted everywhere, so it reads at a calm pace. */
const BADGE_REFRESH_MS = 20_000;

export interface TowerSession {
	terminalId: string;
	workspaceId: string;
	agentId: string;
	status: PaneStatus;
	startedAt: number;
	lastEventAt: number;
	isChat: boolean;
	backgroundTasks: number;
	queuedPrompts: number;
	subagents: number;
}

/**
 * Every live agent on this device, one row per terminal or chat, sorted so
 * whoever is waiting on you comes first. The rail and the Tower page share
 * one query, so the badge and the list never disagree.
 */
/**
 * `live` is for the open Tower; the rail badge shares the same cached query
 * and only sets the slower pace while the Tower is closed.
 */
export function useTowerSessions({ live = false }: { live?: boolean } = {}) {
	const { activeHostUrl } = useLocalHostService();
	const terminalSeenAt = useNotificationStore((state) => state.terminalSeenAt);
	const query = useQuery({
		queryKey: ["tower", "terminal-agents", activeHostUrl] as const,
		enabled: Boolean(activeHostUrl),
		refetchInterval: live ? TOWER_REFRESH_MS : BADGE_REFRESH_MS,
		queryFn: hostQueryFn(activeHostUrl ?? null, (hostUrl, { signal }) =>
			getHostServiceClientByUrl(hostUrl).terminalAgents.list.query(undefined, {
				signal,
			}),
		),
	});

	const sessions = useMemo<TowerSession[]>(() => {
		const live = (query.data ?? []).filter(
			(binding) => binding.endedAt === undefined,
		);
		return sortForTower(
			live.map((binding) => ({
				terminalId: binding.terminalId,
				workspaceId: binding.workspaceId,
				agentId: binding.agentId,
				status: deriveTerminalAgentStatus({
					lastEventType: binding.lastEventType,
					lastEventAt: binding.lastEventAt,
					lastSeenAt: terminalSeenAt[binding.terminalId],
				}),
				startedAt: binding.startedAt,
				lastEventAt: binding.lastEventAt,
				isChat: Boolean(binding.chatSessionId),
				backgroundTasks: binding.backgroundTasks?.length ?? 0,
				queuedPrompts: binding.queuedPrompts ?? 0,
				subagents: binding.subagents?.length ?? 0,
			})),
		);
	}, [query.data, terminalSeenAt]);

	const needsYouCount = sessions.filter(
		(session) => towerBucketFor(session.status) === "needs-you",
	).length;

	return {
		sessions,
		needsYouCount,
		hostUrl: activeHostUrl,
		isPending: query.isPending,
		isError: query.isError,
		refetch: query.refetch,
	};
}
