import type { OrchestrationTask } from "@dolphin/shared/orchestration";
import { Trans, useLingui } from "@lingui/react/macro";
import { AgentIcon } from "renderer/components/AgentIcon";
import {
	choiceOf,
	costRatio,
	ORCHESTRATION_TASK_UI,
} from "renderer/components/OrchestrationPlanRows";

const EXAMPLE: readonly { task: OrchestrationTask; model: string }[] = [
	{ task: "code", model: "opus" },
	{ task: "tests", model: "haiku" },
	{ task: "explore", model: "haiku" },
];

/** What a split looks like, before Claude reads the project to propose one. */
export function SplitExample({
	rates,
}: {
	rates: Readonly<Record<string, number>>;
}) {
	const { t } = useLingui();
	return (
		<ul className="flex flex-col gap-4">
			{EXAMPLE.map(({ task, model }) => {
				const { icon: Icon, label } = ORCHESTRATION_TASK_UI[task];
				const ratio = costRatio(rates, "opus", model);
				return (
					<li key={task} className="flex items-start gap-3">
						<Icon
							aria-hidden
							className="mt-px size-[18px] shrink-0 text-muted-foreground"
						/>
						<p className="min-w-0 flex-1 font-medium text-sm leading-5">
							{t(label)}
						</p>
						<div className="flex shrink-0 flex-col items-end gap-1">
							<span className="flex items-center gap-2 text-sm leading-5">
								<AgentIcon presetId="claude" className="size-3.5" />
								{choiceOf({ model }).label}
							</span>
							{ratio !== null && (
								<span className="text-[11px] text-muted-foreground tabular-nums leading-4">
									<Trans>{ratio}× cheaper</Trans>
								</span>
							)}
						</div>
					</li>
				);
			})}
		</ul>
	);
}
