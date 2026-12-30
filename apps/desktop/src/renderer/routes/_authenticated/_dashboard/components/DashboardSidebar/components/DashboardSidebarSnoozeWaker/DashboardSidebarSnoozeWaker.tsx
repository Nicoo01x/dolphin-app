import { useEffect, useReducer } from "react";
import { shouldWakeWorkspace } from "renderer/routes/_authenticated/_dashboard/utils/workspaceSnooze";
import { useDashboardSidebarState } from "renderer/routes/_authenticated/hooks/useDashboardSidebarState";
import { useNotificationStore } from "renderer/stores/notifications";
import { useSidebarWorkspaceStatuses } from "../../providers/DashboardSidebarWorkspaceStatusProvider";
import type { DashboardSidebarSnoozedWorkspace } from "../../types";

// A timer stands still while the computer sleeps, so look again regularly
// instead of trusting one long wait.
const MAX_WAIT_MS = 5 * 60 * 1000;

interface DashboardSidebarSnoozeWakerProps {
	snoozedWorkspaces: DashboardSidebarSnoozedWorkspace[];
	activeWorkspaceId: string | null;
}

/**
 * Brings snoozed workspaces back, marked unread, when their time is up or an
 * agent needs the user. Renders nothing; mounted only while some are snoozed.
 */
export function DashboardSidebarSnoozeWaker({
	snoozedWorkspaces,
	activeWorkspaceId,
}: DashboardSidebarSnoozeWakerProps) {
	const statuses = useSidebarWorkspaceStatuses();
	const { setWorkspaceSnooze } = useDashboardSidebarState();
	const setManualUnread = useNotificationStore((s) => s.setManualUnread);
	const [tick, lookAgain] = useReducer((count: number) => count + 1, 0);

	// biome-ignore lint/correctness/useExhaustiveDependencies: tick re-runs the check when the timer fires
	useEffect(() => {
		const now = Date.now();
		let nextReturn = Number.POSITIVE_INFINITY;
		for (const { id, projectId, snooze } of snoozedWorkspaces) {
			if (shouldWakeWorkspace(snooze, statuses.get(id), now)) {
				setWorkspaceSnooze(id, projectId, null);
				if (id !== activeWorkspaceId) setManualUnread(id);
			} else if (snooze.until !== null) {
				nextReturn = Math.min(nextReturn, snooze.until);
			}
		}
		if (nextReturn === Number.POSITIVE_INFINITY) return;
		const timer = setTimeout(
			lookAgain,
			Math.min(nextReturn - now, MAX_WAIT_MS),
		);
		return () => clearTimeout(timer);
	}, [
		snoozedWorkspaces,
		statuses,
		activeWorkspaceId,
		setWorkspaceSnooze,
		setManualUnread,
		tick,
	]);

	return null;
}
