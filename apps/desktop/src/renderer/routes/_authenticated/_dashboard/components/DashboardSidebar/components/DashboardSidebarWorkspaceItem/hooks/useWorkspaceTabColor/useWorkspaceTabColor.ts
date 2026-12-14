import type { WorkspaceState } from "@dolphin/panes";
import { eq } from "@tanstack/db";
import { useLiveQuery } from "@tanstack/react-db";
import { useCollections } from "renderer/routes/_authenticated/providers/CollectionsProvider";

export function tabColorOf(
	layout: WorkspaceState<unknown> | null | undefined,
): string | undefined {
	if (!layout?.tabs?.length) return undefined;
	const active = layout.tabs.find((tab) => tab.id === layout.activeTabId);
	return active?.color ?? layout.tabs.find((tab) => tab.color)?.color;
}

export function useWorkspaceTabColor(workspaceId: string): string | undefined {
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
	const row = rows.find((candidate) => candidate.workspaceId === workspaceId);
	return tabColorOf(row?.paneLayout as WorkspaceState<unknown> | undefined);
}
