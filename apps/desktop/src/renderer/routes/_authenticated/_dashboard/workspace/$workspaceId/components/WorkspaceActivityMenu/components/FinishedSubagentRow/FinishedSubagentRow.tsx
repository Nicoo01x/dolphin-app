import { Trans, useLingui } from "@lingui/react/macro";
import { CircleCheck } from "lucide-react";
import type { FinishedSubagent } from "../../stores/activityPanelStore";

export function FinishedSubagentRow({
	entry,
	source,
	runs = 1,
	onOpen,
}: {
	entry: FinishedSubagent;
	source?: string;
	/** Finished runs with this name; the row opens the latest. */
	runs?: number;
	onOpen: (entry: FinishedSubagent) => void;
}) {
	const { t } = useLingui();
	return (
		<button
			type="button"
			onClick={() => onOpen(entry)}
			className="flex min-h-7 w-full items-center gap-2 rounded-md py-0.5 pr-2 pl-2 text-left text-xs outline-none transition-colors hover:bg-accent focus-visible:bg-accent"
		>
			<CircleCheck
				className="size-3.5 shrink-0 text-muted-foreground/60"
				aria-hidden="true"
			/>
			<span className="flex min-w-0 flex-1 flex-col">
				<span className="min-w-0 truncate text-muted-foreground">
					{entry.name || t({ message: "Subagent" })}
				</span>
				{source && (
					<span className="min-w-0 truncate text-[11px] text-muted-foreground/70">
						{source}
					</span>
				)}
			</span>
			{runs > 1 && (
				<span className="shrink-0 text-[11px] text-muted-foreground/70 tabular-nums">
					×{runs}
				</span>
			)}
			<span className="sr-only">
				<Trans context="subagent status">Done</Trans>
			</span>
		</button>
	);
}
