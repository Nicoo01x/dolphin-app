import {
	ORCHESTRATION_TASKS,
	type OrchestrationAssignments,
	type OrchestrationStep,
	type OrchestrationTask,
} from "@dolphin/shared/orchestration";
import { Trans, useLingui } from "@lingui/react/macro";
import { TaskEffortSelect } from "./components/TaskEffortSelect";
import { TaskModelSelect } from "./components/TaskModelSelect";
import { costRatio } from "./utils/costRatio";
import { ORCHESTRATION_TASK_UI } from "./utils/orchestrationTasks";

interface OrchestrationPlanRowsProps {
	assignments: OrchestrationAssignments;
	/** List price per input token of each model, to compare them. */
	rates: Readonly<Record<string, number>>;
	/** Codex is on this machine, so tasks can go to it. */
	codexInstalled: boolean;
	onChange: (next: OrchestrationAssignments) => void;
	disabled?: boolean;
}

export function OrchestrationPlanRows({
	assignments,
	rates,
	codexInstalled,
	onChange,
	disabled,
}: OrchestrationPlanRowsProps) {
	const { t } = useLingui();
	const main = assignments.code.step?.model;
	const assign = (task: OrchestrationTask, step: OrchestrationStep | null) =>
		onChange({
			...assignments,
			[task]: {
				step,
				// The reason argued for another model, not for another effort.
				reason:
					step?.model === assignments[task].step?.model
						? assignments[task].reason
						: "",
			},
		});
	return (
		<ul className="flex flex-col gap-4">
			{ORCHESTRATION_TASKS.map((task) => {
				const { step, reason } = assignments[task];
				const { icon: Icon, label } = ORCHESTRATION_TASK_UI[task];
				const name = t(label);
				const ratio = costRatio(rates, main, step?.model);
				return (
					<li key={task} className="flex items-start gap-3">
						<Icon
							aria-hidden
							className="mt-px size-[18px] shrink-0 text-muted-foreground"
						/>
						<div className="min-w-0 flex-1">
							<p className="font-medium text-sm leading-5">{name}</p>
							{reason && (
								<p className="mt-0.5 text-pretty text-muted-foreground text-xs leading-4">
									{reason}
								</p>
							)}
						</div>
						<div className="flex shrink-0 flex-col items-end gap-1">
							<TaskModelSelect
								step={step}
								delegable={task !== "code"}
								codexInstalled={codexInstalled}
								disabled={disabled}
								label={t({ message: `Model for: ${name}` })}
								onChange={(next) => assign(task, next)}
							/>
							{step && (
								<div className="flex items-center gap-1 text-muted-foreground text-xs tabular-nums">
									{step.agent === "codex" ? (
										<Trans>Codex quota</Trans>
									) : (
										ratio !== null && <Trans>{ratio}× cheaper</Trans>
									)}
									<TaskEffortSelect
										step={step}
										disabled={disabled}
										label={t({ message: `Effort for: ${name}` })}
										onChange={(next) => assign(task, next)}
									/>
								</div>
							)}
						</div>
					</li>
				);
			})}
		</ul>
	);
}
