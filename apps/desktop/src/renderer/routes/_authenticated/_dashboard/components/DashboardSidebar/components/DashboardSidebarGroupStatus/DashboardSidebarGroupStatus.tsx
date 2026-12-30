import { WaveSpinner } from "@dolphin/ui/atoms/WaveSpinner";
import { cn } from "@dolphin/ui/utils";
import { useLingui } from "@lingui/react/macro";
import { useMemo } from "react";
import { StatusIndicator } from "renderer/screens/main/components/StatusIndicator";
import type { ActivePaneStatus } from "shared/tabs-types";
import { useSidebarGroupStatus } from "../../providers/DashboardSidebarWorkspaceStatusProvider";
import type { DashboardSidebarWorkspace } from "../../types";

interface DashboardSidebarGroupStatusProps {
	/** The rows the collapsed group hides. */
	workspaces: readonly Pick<DashboardSidebarWorkspace, "id">[];
	className?: string;
	id?: string;
}

/** Stands in for the rows a collapsed group hides: their most urgent state. */
export function DashboardSidebarGroupStatus({
	workspaces,
	className,
	id,
}: DashboardSidebarGroupStatusProps) {
	const { t } = useLingui();
	const workspaceIds = useMemo(
		() => workspaces.map((workspace) => workspace.id),
		[workspaces],
	);
	const status = useSidebarGroupStatus(workspaceIds);
	if (!status) return null;
	const labels: Record<ActivePaneStatus, string> = {
		permission: t({ message: "Needs attention" }),
		failed: t({ message: "Failed", context: "agent status" }),
		working: t({ message: "Working" }),
		review: t({ message: "Finished" }),
	};
	return (
		<span
			id={id}
			role="img"
			aria-label={labels[status]}
			title={labels[status]}
			data-status={status}
			className={cn(
				"flex size-4 shrink-0 items-center justify-center",
				className,
			)}
		>
			{status === "working" ? (
				<WaveSpinner size="compact" className="text-foreground/80" />
			) : (
				<StatusIndicator status={status} />
			)}
		</span>
	);
}
