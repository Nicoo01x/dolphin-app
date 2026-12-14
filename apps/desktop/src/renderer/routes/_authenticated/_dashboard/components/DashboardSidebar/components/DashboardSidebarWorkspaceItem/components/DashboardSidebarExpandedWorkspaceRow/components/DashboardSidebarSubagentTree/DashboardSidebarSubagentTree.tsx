import { cn } from "@dolphin/ui/utils";
import { useNavigate } from "@tanstack/react-router";
import type { SyntheticEvent } from "react";
import { RailStep } from "renderer/routes/_authenticated/_dashboard/components/RailStep";
import { navigateToWorkspace } from "renderer/routes/_authenticated/_dashboard/utils/workspace-navigation";
import { useChatSubagentStore } from "renderer/routes/_authenticated/_dashboard/workspace/$workspaceId/hooks/usePaneRegistry/stores/chatSubagentStore";
import type { TabSubagent } from "renderer/routes/_authenticated/_dashboard/workspace/$workspaceId/utils/collectTabSubagents";
import type { DashboardSidebarWorkspaceIndentation } from "../../../../../../types";
import { DashboardSidebarSubagentRow } from "./components/DashboardSidebarSubagentRow";

interface DashboardSidebarSubagentTreeProps {
	workspaceId: string;
	subagents: readonly TabSubagent[];
	indentation: DashboardSidebarWorkspaceIndentation;
}

function stopRowEvent(event: SyntheticEvent) {
	event.stopPropagation();
}

export function DashboardSidebarSubagentTree({
	workspaceId,
	subagents,
	indentation,
}: DashboardSidebarSubagentTreeProps) {
	const navigate = useNavigate();
	const open = (subagent: TabSubagent) => {
		useChatSubagentStore.getState().open(subagent.terminalId, subagent.taskId);
		void navigateToWorkspace(workspaceId, navigate, {
			search: {
				terminalId: subagent.terminalId,
				focusRequestId: crypto.randomUUID(),
			},
		});
	};
	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: only stops propagation so the rows never drag or activate the workspace row
		<div
			onMouseDown={stopRowEvent}
			onTouchStart={stopRowEvent}
			onClick={stopRowEvent}
			onDoubleClick={stopRowEvent}
			onKeyDown={stopRowEvent}
			className={cn(
				"pr-2 pb-0.5",
				indentation === "top-level"
					? "pl-[10px]"
					: indentation === "grouped"
						? "pl-[42px]"
						: "pl-[26px]",
			)}
		>
			{subagents.map((subagent) => (
				<RailStep key={subagent.key}>
					<DashboardSidebarSubagentRow subagent={subagent} onOpen={open} />
				</RailStep>
			))}
		</div>
	);
}
