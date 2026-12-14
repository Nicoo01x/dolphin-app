import { WaveSpinner } from "@dolphin/ui/atoms/WaveSpinner";
import { cn } from "@dolphin/ui/utils";
import { useLingui } from "@lingui/react/macro";
import { CheckIcon } from "lucide-react";
import { useChatSubagentStore } from "../../../../hooks/usePaneRegistry/stores/chatSubagentStore";
import type { TabSubagent } from "../../../../utils/collectTabSubagents";

function useEnteredSubagentId(terminalId: string): string | null {
	return useChatSubagentStore(
		(state) =>
			state.paths[terminalId]?.[0]?.id ?? state.opened[terminalId] ?? null,
	);
}

export function SubagentChip({
	subagent,
	onEnter,
}: {
	subagent: TabSubagent;
	onEnter: (subagent: TabSubagent, isEntered: boolean) => void;
}) {
	const { t } = useLingui();
	const isEntered =
		useEnteredSubagentId(subagent.terminalId) === subagent.taskId;
	const name = subagent.name || t({ message: "Subagent" });
	return (
		<button
			type="button"
			aria-pressed={isEntered}
			title={name}
			onClick={() => onEnter(subagent, isEntered)}
			className={cn(
				"flex h-6 max-w-44 shrink-0 items-center gap-1.5 rounded-md px-2 text-[11px] outline-none transition-colors focus-visible:ring-1 focus-visible:ring-ring",
				isEntered
					? "bg-[var(--header-tab-selected,var(--card))] text-foreground"
					: "text-muted-foreground hover:bg-fill-hover hover:text-foreground",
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
