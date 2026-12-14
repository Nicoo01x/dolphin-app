import type { WorkspaceStore } from "@dolphin/panes";
import type { StoreApi } from "zustand/vanilla";
import { useChatSubagentStore } from "../../hooks/usePaneRegistry/stores/chatSubagentStore";
import type { PaneViewerData } from "../../types";
import type { TabSubagent } from "../../utils/collectTabSubagents";
import { focusTerminalPane } from "../../utils/focusTerminalPane";
import { SubagentChip } from "./components/SubagentChip";

export function TabSubagentChips({
	subagents,
	store,
}: {
	subagents: readonly TabSubagent[];
	store: StoreApi<WorkspaceStore<PaneViewerData>>;
}) {
	const enter = (subagent: TabSubagent, isEntered: boolean) => {
		if (!focusTerminalPane(store, subagent.terminalId)) return;
		useChatSubagentStore
			.getState()
			.open(subagent.terminalId, isEntered ? null : subagent.taskId);
	};
	return subagents.map((subagent) => (
		<SubagentChip key={subagent.key} subagent={subagent} onEnter={enter} />
	));
}
