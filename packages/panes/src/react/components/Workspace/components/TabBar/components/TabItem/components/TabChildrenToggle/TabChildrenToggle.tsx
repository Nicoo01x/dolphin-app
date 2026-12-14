import { cn } from "@dolphin/ui/utils";
import { useLingui } from "@lingui/react/macro";
import { ChevronDownIcon } from "lucide-react";

interface TabChildrenToggleProps {
	count: number;
	isExpanded: boolean;
	onToggle: () => void;
}

export function TabChildrenToggle({
	count,
	isExpanded,
	onToggle,
}: TabChildrenToggleProps) {
	const { t } = useLingui();
	return (
		<button
			aria-expanded={isExpanded}
			aria-label={
				isExpanded
					? t({ message: "Hide nested tabs" })
					: t({ message: `Show ${count} nested tabs` })
			}
			className={cn(
				"flex h-5 shrink-0 cursor-pointer items-center gap-0.5 rounded px-1 text-[10px] text-muted-foreground tabular-nums leading-none transition-colors hover:bg-fill-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
				isExpanded && "bg-fill-hover text-foreground",
			)}
			onClick={(event) => {
				event.stopPropagation();
				onToggle();
			}}
			onMouseDown={(event) => {
				event.preventDefault();
				event.stopPropagation();
			}}
			type="button"
		>
			{!isExpanded && <span>{count}</span>}
			<ChevronDownIcon
				className={cn(
					"size-3 transition-transform duration-150 ease-out",
					isExpanded && "rotate-180",
				)}
			/>
		</button>
	);
}
