import { Tooltip, TooltipContent, TooltipTrigger } from "@dolphin/ui/tooltip";
import { cn } from "@dolphin/ui/utils";
import { Trans, useLingui } from "@lingui/react/macro";
import { LuAlarmClockOff } from "react-icons/lu";
import { formatSnoozeUntil } from "renderer/routes/_authenticated/_dashboard/utils/workspaceSnooze";
import type { DashboardSidebarSnoozedWorkspace } from "../../../../types";
import { DashboardSidebarGroupStatus } from "../../../DashboardSidebarGroupStatus";

interface SnoozedWorkspaceRowProps {
	workspace: DashboardSidebarSnoozedWorkspace;
	isActive: boolean;
	onOpen: () => void;
	onWake: () => void;
}

export function SnoozedWorkspaceRow({
	workspace,
	isActive,
	onOpen,
	onWake,
}: SnoozedWorkspaceRowProps) {
	const { t } = useLingui();
	const { until } = workspace.snooze;
	const when = until === null ? null : formatSnoozeUntil(until);

	return (
		<div
			className={cn(
				"group/snoozed relative flex h-7 items-center rounded-md text-[13px] transition-colors",
				isActive
					? "bg-fill-selected text-foreground"
					: "text-muted-foreground hover:bg-fill-hover hover:text-foreground",
			)}
		>
			<button
				type="button"
				onClick={onOpen}
				aria-current={isActive ? "page" : undefined}
				className="flex h-full min-w-0 flex-1 items-center gap-2 rounded-md pl-2 pr-8 text-left"
			>
				<DashboardSidebarGroupStatus workspaces={[workspace]} />
				<span className="min-w-0 truncate">
					{workspace.name}
					{workspace.projectName && (
						<span className="ml-1.5 text-[11px] text-muted-foreground">
							{workspace.projectName}
						</span>
					)}
				</span>
				{when && (
					<span
						title={t({ message: `Comes back: ${when}` })}
						className="-mr-6 ml-auto shrink-0 text-[11px] tabular-nums text-muted-foreground transition-opacity group-has-[:focus-visible]/snoozed:opacity-0 group-hover/snoozed:opacity-0"
					>
						<span className="sr-only">
							{t({ message: `Comes back: ${when}` })}
						</span>
						<span aria-hidden>{when}</span>
					</span>
				)}
			</button>
			<Tooltip delayDuration={700}>
				<TooltipTrigger asChild>
					<button
						type="button"
						aria-label={t({ message: `Wake up ${workspace.name}` })}
						onClick={onWake}
						className="absolute right-1 flex size-5 items-center justify-center rounded opacity-0 transition-[opacity,background-color,scale] hover:bg-fill-hover focus-visible:opacity-100 active:scale-95 group-has-[:focus-visible]/snoozed:opacity-100 group-hover/snoozed:opacity-100"
					>
						<LuAlarmClockOff className="size-3.5" />
					</button>
				</TooltipTrigger>
				<TooltipContent side="bottom">
					<Trans>Wake up</Trans>
				</TooltipContent>
			</Tooltip>
		</div>
	);
}
