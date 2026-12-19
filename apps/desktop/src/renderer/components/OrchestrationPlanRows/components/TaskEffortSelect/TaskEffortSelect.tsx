import { getAgentEfforts } from "@dolphin/shared/agent-models";
import type { OrchestrationStep } from "@dolphin/shared/orchestration";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@dolphin/ui/select";
import { Trans, useLingui } from "@lingui/react/macro";

/** Radix Select can't hold an empty value; this stands for "not set". */
const DEFAULT = "__default";

interface TaskEffortSelectProps {
	step: OrchestrationStep;
	onChange: (step: OrchestrationStep) => void;
	disabled?: boolean;
	label: string;
}

/** How hard the task's model thinks, which weighs on its cost like the model does. */
export function TaskEffortSelect({
	step: { effort, ...step },
	onChange,
	disabled,
	label,
}: TaskEffortSelectProps) {
	const { t } = useLingui();
	const efforts = getAgentEfforts(step.agent ?? "claude", step.model);
	return (
		<Select
			value={effort ?? DEFAULT}
			disabled={disabled}
			onValueChange={(next) =>
				onChange(next === DEFAULT ? step : { ...step, effort: next })
			}
		>
			<SelectTrigger
				size="sm"
				aria-label={label}
				className="-mr-1 gap-1 rounded-md border-transparent bg-transparent px-1 py-0 text-muted-foreground text-xs shadow-none hover:bg-foreground/[0.06] hover:text-foreground data-[size=sm]:h-6 dark:bg-transparent dark:hover:bg-foreground/[0.08] [&_svg:not([class*='text-'])]:size-3"
			>
				<SelectValue>
					{effort
						? (efforts.find(({ id }) => id === effort)?.label ?? effort)
						: t({ message: "Effort" })}
				</SelectValue>
			</SelectTrigger>
			<SelectContent align="end">
				<SelectItem value={DEFAULT}>
					<Trans>Default effort</Trans>
				</SelectItem>
				{efforts.map(({ id, label: name }) => (
					<SelectItem key={id} value={id}>
						{name}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}
