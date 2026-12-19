import type {
	OrchestrationAssignments,
	OrchestrationPlan,
} from "@dolphin/shared/orchestration";
import { Button } from "@dolphin/ui/button";
import { cn } from "@dolphin/ui/utils";
import { Trans } from "@lingui/react/macro";
import { useId, useState } from "react";
import { HiChevronDown } from "react-icons/hi2";
import { OrchestrationPlanRows } from "renderer/components/OrchestrationPlanRows";

export interface ProjectPlanItemProps {
	name: string;
	running: boolean;
	error: string | null;
	plan:
		| (OrchestrationPlan & { status: "suggested" | "applied" | "dismissed" })
		| null;
	rates: Readonly<Record<string, number>>;
	codexInstalled: boolean;
	onAnalyze: () => void;
	onAccept: (assignments: OrchestrationAssignments) => void;
	onTurnOff: () => void;
}

export function ProjectPlanItem({
	name,
	running,
	error,
	plan,
	rates,
	codexInstalled,
	onAnalyze,
	onAccept,
	onTurnOff,
}: ProjectPlanItemProps) {
	const [open, setOpen] = useState(false);
	const panelId = useId();
	const applied = plan?.status === "applied";
	const failed = error !== null && !running;

	const status = running ? (
		<Trans>Claude is reading the project</Trans>
	) : error ? (
		error
	) : applied ? (
		<Trans>New chats use this split</Trans>
	) : plan ? (
		<Trans>You are not using its recommendation</Trans>
	) : (
		<Trans>Not analyzed yet</Trans>
	);

	return (
		<li className="rounded-xl bg-foreground/[0.04]">
			<div className="flex items-center gap-2 py-3 pr-3 pl-4">
				<div className="min-w-0 flex-1">
					<p className="truncate font-medium text-sm">{name}</p>
					<p
						className={cn(
							"mt-0.5 break-words text-xs",
							failed ? "text-destructive" : "text-muted-foreground",
						)}
					>
						{status}
					</p>
				</div>
				<Button
					type="button"
					size="sm"
					variant="ghost"
					className="rounded-full"
					disabled={running}
					onClick={onAnalyze}
				>
					{plan ? <Trans>Analyze again</Trans> : <Trans>Analyze</Trans>}
				</Button>
				{plan && (
					<Button
						type="button"
						size="sm"
						variant="secondary"
						className="rounded-full"
						aria-expanded={open}
						aria-controls={panelId}
						onClick={() => setOpen(!open)}
					>
						<Trans>Models</Trans>
						<HiChevronDown
							className={cn(
								"size-3.5 transition-transform duration-200",
								open && "rotate-180",
							)}
						/>
					</Button>
				)}
			</div>
			{open && plan && (
				<div id={panelId} className="px-4 pt-2 pb-4">
					<p className="mb-5 max-w-[65ch] text-pretty text-muted-foreground text-xs">
						{plan.summary}
					</p>
					<OrchestrationPlanRows
						assignments={plan.assignments}
						rates={rates}
						codexInstalled={codexInstalled}
						disabled={running}
						onChange={onAccept}
					/>
					<div className="mt-5 flex justify-end">
						{applied ? (
							<Button
								type="button"
								size="sm"
								variant="ghost"
								className="rounded-full"
								onClick={onTurnOff}
							>
								<Trans>Stop using it</Trans>
							</Button>
						) : (
							<Button
								type="button"
								size="sm"
								className="rounded-full"
								onClick={() => onAccept(plan.assignments)}
							>
								<Trans>Use this</Trans>
							</Button>
						)}
					</div>
				</div>
			)}
		</li>
	);
}
