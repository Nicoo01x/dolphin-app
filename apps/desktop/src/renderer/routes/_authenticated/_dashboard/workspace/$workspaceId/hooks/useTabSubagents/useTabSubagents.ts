import type { WorkspaceStore } from "@dolphin/panes";
import { useMemo } from "react";
import { useTerminalAgentBindings } from "renderer/hooks/host-service/useTerminalAgentBindings";
import { useStore } from "zustand";
import type { StoreApi } from "zustand/vanilla";
import type { PaneViewerData } from "../../types";
import {
	collectLiveTabSubagents,
	type TabSubagent,
} from "../../utils/collectTabSubagents";

/** Running subagents per tab id, from the same bindings as the activity menu. */
export function useTabSubagents(
	workspaceId: string,
	store: StoreApi<WorkspaceStore<PaneViewerData>>,
): Map<string, TabSubagent[]> {
	const tabs = useStore(store, (state) => state.tabs);
	const bindings = useTerminalAgentBindings(workspaceId);
	return useMemo(
		() => collectLiveTabSubagents(tabs, bindings),
		[tabs, bindings],
	);
}
