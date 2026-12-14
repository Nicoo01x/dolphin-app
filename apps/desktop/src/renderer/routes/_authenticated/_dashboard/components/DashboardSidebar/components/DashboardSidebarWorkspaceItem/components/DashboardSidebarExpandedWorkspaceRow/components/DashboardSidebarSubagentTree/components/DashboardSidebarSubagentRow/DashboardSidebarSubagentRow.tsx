import { WaveSpinner } from "@dolphin/ui/atoms/WaveSpinner";
import { cn } from "@dolphin/ui/utils";
import { useLingui } from "@lingui/react/macro";
import { CheckIcon } from "lucide-react";
import { useChatSubagentStore } from "renderer/routes/_authenticated/_dashboard/workspace/$workspaceId/hooks/usePaneRegistry/stores/chatSubagentStore";
import type { TabSubagent } from "renderer/routes/_authenticated/_dashboard/workspace/$workspaceId/utils/collectTabSubagents";

interface DashboardSidebarSubagentRowProps {
	subagent: TabSubagent;
	onOpen: (subagent: TabSubagent) => void;
}

export function DashboardSidebarSubagentRow({
	subagent,
	onOpen,
}: DashboardSidebarSubagentRowProps) {
	const { t } = useLingui();
	const isOpen = useChatSubagentStore(
		(state) =>
			(state.paths[subagent.terminalId]?.[0]?.id ??
				state.opened[subagent.terminalId] ??
				null) === subagent.taskId,
	);
	const name = subagent.name || t({ message: "Subagent" });
	return (
		<button
			type="button"
			title={name}
			aria-current={isOpen || undefined}
			onClick={() => onOpen(subagent)}
			className={cn(
				"flex h-7 w-full min-w-0 items-center gap-1.5 rounded-md px-1.5 text-left text-[12px] outline-none transition-colors hover:bg-fill-hover focus-visible:ring-1 focus-visible:ring-ring",
				isOpen ? "text-foreground" : "text-foreground/70 hover:text-foreground",
			)}
		>
			{subagent.running ? (
				<span
					role="img"
					aria-label={t({ message: "Running" })}
					className="flex size-3 shrink-0 items-center justify-center"
				>
					<WaveSpinner className="text-muted-foreground/70" />
				</span>
			) : (
				<CheckIcon
					aria-label={t({ context: "subagent status", message: "Done" })}
					className="size-3 shrink-0 text-muted-foreground/70"
				/>
			)}
			<span className="min-w-0 truncate">{name}</span>
			{subagent.nested > 0 && (
				<span className="shrink-0 text-[10px] text-muted-foreground tabular-nums">
					+{subagent.nested}
				</span>
			)}
		</button>
	);
}
