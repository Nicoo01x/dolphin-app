import { useLingui } from "@lingui/react/macro";
import { useNavigate } from "@tanstack/react-router";
import { reportRendererError } from "renderer/lib/report-renderer-error";
import { navigateToWorkspace } from "renderer/routes/_authenticated/_dashboard/utils/workspace-navigation";
import { useDashboardSidebarState } from "renderer/routes/_authenticated/hooks/useDashboardSidebarState";
import { useSidebarSectionsCollapseStore } from "renderer/stores/sidebar-sections-collapse";
import type { DashboardSidebarSnoozedWorkspace } from "../../types";
import { DashboardSidebarCollapsible } from "../DashboardSidebarCollapsible";
import { DashboardSidebarSectionHeader } from "../DashboardSidebarSectionHeader";
import { SnoozedWorkspaceRow } from "./components/SnoozedWorkspaceRow";

interface DashboardSidebarSnoozedSectionProps {
	snoozedWorkspaces: DashboardSidebarSnoozedWorkspace[];
	activeWorkspaceId: string | null;
}

/** What the user put off, collapsed by default. Gone when there is none. */
export function DashboardSidebarSnoozedSection({
	snoozedWorkspaces,
	activeWorkspaceId,
}: DashboardSidebarSnoozedSectionProps) {
	const { t } = useLingui();
	const navigate = useNavigate();
	const { setWorkspaceSnooze } = useDashboardSidebarState();
	const isSectionCollapsed = useSidebarSectionsCollapseStore(
		(s) => s.collapsed.snoozed,
	);

	if (snoozedWorkspaces.length === 0) return null;

	return (
		// Sessions ends with the list's bottom padding; sit right after its rows.
		<div className="-mt-5 pb-8">
			<DashboardSidebarSectionHeader
				label={t({ message: "Snoozed" })}
				section="snoozed"
				workspaces={snoozedWorkspaces}
			/>
			<DashboardSidebarCollapsible isCollapsed={isSectionCollapsed}>
				<div className="flex flex-col gap-px px-2">
					{snoozedWorkspaces.map((workspace) => (
						<SnoozedWorkspaceRow
							key={workspace.id}
							workspace={workspace}
							isActive={workspace.id === activeWorkspaceId}
							onOpen={() =>
								void navigateToWorkspace(workspace.id, navigate).catch(
									reportRendererError,
								)
							}
							onWake={() =>
								setWorkspaceSnooze(workspace.id, workspace.projectId, null)
							}
						/>
					))}
				</div>
			</DashboardSidebarCollapsible>
		</div>
	);
}
