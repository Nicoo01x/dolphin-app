import { cn } from "@dolphin/ui/utils";
import { useLingui } from "@lingui/react/macro";
import { HiChevronRight } from "react-icons/hi2";

interface DashboardSidebarSubagentsToggleProps {
	count: number;
	isExpanded: boolean;
	onToggle: () => void;
}

export function DashboardSidebarSubagentsToggle({
	count,
	isExpanded,
	onToggle,
}: DashboardSidebarSubagentsToggleProps) {
	const { t } = useLingui();
	return (
		<button
			type="button"
			aria-expanded={isExpanded}
			aria-label={
				isExpanded
					? t({ message: "Hide subagents" })
					: t({ message: `Show ${count} subagents` })
			}
			onClick={onToggle}
			className="flex h-5 shrink-0 items-center gap-0.5 rounded px-1 text-[11px] text-muted-foreground tabular-nums outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring"
		>
			{!isExpanded && <span>{count}</span>}
			<HiChevronRight
				aria-hidden
				className={cn(
					"size-3 transition-transform duration-150",
					isExpanded && "rotate-90",
				)}
			/>
		</button>
	);
}
