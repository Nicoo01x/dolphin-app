import { ORCHESTRATION_MODELS } from "@dolphin/shared/orchestration";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@dolphin/ui/select";
import { Trans } from "@lingui/react/macro";

const MODEL_NAMES: Record<string, string> = {
	fable: "Fable",
	opus: "Opus",
	sonnet: "Sonnet",
	haiku: "Haiku",
};
/** Radix Select can't hold an empty value; this stands for "no delegation". */
const MAIN = "__main";

interface TaskModelSelectProps {
	model: string | undefined;
	onChange: (model: string | undefined) => void;
	/** The task can stay in the main chat. */
	canStay: boolean;
	disabled?: boolean;
	label: string;
}

export function TaskModelSelect({
	model,
	onChange,
	canStay,
	disabled,
	label,
}: TaskModelSelectProps) {
	return (
		<Select
			value={model ?? MAIN}
			disabled={disabled}
			onValueChange={(next) => onChange(next === MAIN ? undefined : next)}
		>
			<SelectTrigger
				size="sm"
				aria-label={label}
				className="w-28 rounded-lg border-transparent bg-foreground/[0.06] shadow-none hover:bg-foreground/[0.1] dark:bg-foreground/[0.08] dark:hover:bg-foreground/[0.13]"
			>
				<SelectValue />
			</SelectTrigger>
			<SelectContent>
				{model && !MODEL_NAMES[model] && (
					<SelectItem value={model}>{model}</SelectItem>
				)}
				{ORCHESTRATION_MODELS.map((id) => (
					<SelectItem key={id} value={id}>
						{MODEL_NAMES[id]}
					</SelectItem>
				))}
				{canStay && (
					<SelectItem value={MAIN}>
						<Trans>Main chat</Trans>
					</SelectItem>
				)}
			</SelectContent>
		</Select>
	);
}
