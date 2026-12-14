import type { WorkspaceState } from "@dolphin/panes";
import { eq } from "@tanstack/db";
import { useLiveQuery } from "@tanstack/react-db";
import { useMemo } from "react";
import { useSidebarWorkspaceStatus } from "renderer/routes/_authenticated/_dashboard/components/DashboardSidebar/providers/DashboardSidebarWorkspaceStatusProvider";
import type { PaneViewerData } from "renderer/routes/_authenticated/_dashboard/workspace/$workspaceId/types";
import type { TabSubagent } from "renderer/routes/_authenticated/_dashboard/workspace/$workspaceId/utils/collectTabSubagents";
import { useCollections } from "renderer/routes/_authenticated/providers/CollectionsProvider";
import {
	workspaceAgentPreset,
	workspaceSubagents,
} from "../../utils/workspaceAgentActivity";

export interface WorkspaceAgentActivity {
	agentPresetId: string | null;
	subagents: TabSubagent[];
}

/** The agent shown on a workspace row and the chat subagents listed under it. */
export function useWorkspaceAgentActivity(
	workspaceId: string,
): WorkspaceAgentActivity {
	const collections = useCollections();
	const { data: rows = [] } = useLiveQuery(
		(query) =>
			query
				.from({ ws: collections.workspaceLocalState })
				.where(({ ws }) => eq(ws.workspaceId, workspaceId))
				.select(({ ws }) => ({
					workspaceId: ws.workspaceId,
					paneLayout: ws.paneLayout,
				})),
		[collections, workspaceId],
	);
	const layout = rows.find((row) => row.workspaceId === workspaceId)
		?.paneLayout as WorkspaceState<PaneViewerData> | undefined;
	const { bindings } = useSidebarWorkspaceStatus(workspaceId);
	return useMemo(
		() => ({
			agentPresetId: workspaceAgentPreset(layout, bindings),
			subagents: workspaceSubagents(layout?.tabs ?? [], bindings),
		}),
		[layout, bindings],
	);
}
