import {
	getAgentEfforts,
	getAgentModelSupport,
} from "@dolphin/shared/agent-models";
import type { ModelStep } from "@dolphin/shared/model-profiles";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@dolphin/ui/select";
import { useLingui } from "@lingui/react/macro";

/** Radix Select can't hold an empty value; this stands for "not set". */
const UNSET = "__unset";

interface ModelStepPickerProps {
	presetId: string;
	value: ModelStep | undefined;
	onChange: (next: ModelStep | undefined) => void;
	/** Label for the unset choice, e.g. "Agent default". */
	unsetLabel: string;
	/** Hide the unset choice (fallback rows always name a model). */
	required?: boolean;
	/** Models already used elsewhere in the chain; the current one stays. */
	excludeModels?: readonly string[];
	ariaLabel: string;
}

/** Model + effort pair for one role of one agent. */
export function ModelStepPicker({
	presetId,
	value,
	onChange,
	unsetLabel,
	required,
	excludeModels,
	ariaLabel,
}: ModelStepPickerProps) {
	const { t } = useLingui();
	const excluded = new Set(
		(excludeModels ?? []).map((model) => model.toLowerCase()),
	);
	const models = (getAgentModelSupport(presetId)?.models ?? []).filter(
		(option) =>
			option.id === value?.model || !excluded.has(option.id.toLowerCase()),
	);
	const efforts = value?.model ? getAgentEfforts(presetId, value.model) : [];
	// A model saved before the catalog changed still shows up instead of
	// silently reading as unset.
	const knownModel = models.some((option) => option.id === value?.model);

	return (
		<div className="flex items-center gap-2">
			<Select
				value={value?.model ?? UNSET}
				onValueChange={(next) => {
					if (next === UNSET) return onChange(undefined);
					const keepEffort = getAgentEfforts(presetId, next).some(
						(effort) => effort.id === value?.effort,
					);
					onChange({
						model: next,
						...(keepEffort && value?.effort ? { effort: value.effort } : {}),
					});
				}}
			>
				<SelectTrigger size="sm" className="w-48" aria-label={ariaLabel}>
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{!required && (
						<SelectItem value={UNSET}>
							<span className="text-muted-foreground">{unsetLabel}</span>
						</SelectItem>
					)}
					{value?.model && !knownModel && (
						<SelectItem value={value.model}>{value.model}</SelectItem>
					)}
					{models.map((option) => (
						<SelectItem key={option.id} value={option.id}>
							{option.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
			{efforts.length > 0 && (
				<Select
					value={value?.effort ?? UNSET}
					onValueChange={(next) => {
						if (!value) return;
						onChange(
							next === UNSET
								? { model: value.model }
								: { model: value.model, effort: next },
						);
					}}
				>
					<SelectTrigger
						size="sm"
						className="w-auto min-w-32"
						aria-label={t({ message: "Effort" })}
					>
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value={UNSET}>
							<span className="text-muted-foreground">
								{t({ message: "Default effort" })}
							</span>
						</SelectItem>
						{efforts.map((effort) => (
							<SelectItem key={effort.id} value={effort.id}>
								{effort.label}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			)}
		</div>
	);
}
