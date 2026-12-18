import {
	ORCHESTRATION_TASKS,
	type OrchestrationAssignments,
} from "@dolphin/shared/orchestration";
import { Trans, useLingui } from "@lingui/react/macro";
import { TaskModelSelect } from "./components/TaskModelSelect";
import { costRatio } from "./utils/costRatio";
import { ORCHESTRATION_TASK_UI } from "./utils/orchestrationTasks";

interface OrchestrationPlanRowsProps {
	assignments: OrchestrationAssignments;
	/** List price per input token of each model, to compare them. */
	rates: Readonly<Record<string, number>>;
	onChange: (next: OrchestrationAssignments) => void;
	disabled?: boolean;
}

export function OrchestrationPlanRows({
	assignments,
	rates,
	onChange,
	disabled,
}: OrchestrationPlanRowsProps) {
	const { t } = useLingui();
	const main = assignments.code.step?.model;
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
								model={step?.model}
								canStay={task !== "code"}
								disabled={disabled}
								label={t({ message: `Model for: ${name}` })}
								onChange={(model) =>
									onChange({
										...assignments,
										// The reason argued for another model.
										[task]: { step: model ? { model } : null, reason: "" },
									})
								}
							/>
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
