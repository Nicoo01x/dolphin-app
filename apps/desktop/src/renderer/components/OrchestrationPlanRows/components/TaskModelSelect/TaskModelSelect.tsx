import type { OrchestrationStep } from "@dolphin/shared/orchestration";
import {
	Select,
	SelectContent,
	SelectGroup,
	SelectItem,
	SelectLabel,
	SelectTrigger,
	SelectValue,
} from "@dolphin/ui/select";
import { Trans } from "@lingui/react/macro";
import type { ReactNode } from "react";
import { AgentIcon } from "renderer/components/AgentIcon";
import {
	choiceOf,
	choiceValue,
	type ModelChoice,
	modelGroups,
	stepFromValue,
} from "../../utils/modelChoices";

/** Radix Select can't hold an empty value; this stands for "no delegation". */
const MAIN = "__main";
const GROUPS = modelGroups();

interface TaskModelSelectProps {
	step: OrchestrationStep | null;
	onChange: (step: OrchestrationStep | null) => void;
	/** Any task but the chat itself: it can stay there or go to Codex. */
	delegable: boolean;
	codexInstalled: boolean;
	disabled?: boolean;
	label: string;
}

function ChoiceGroup({
	title,
	choices,
}: {
	title: ReactNode;
	choices: readonly ModelChoice[];
}) {
	return (
		<SelectGroup>
			<SelectLabel>{title}</SelectLabel>
			{choices.map((choice) => (
				<ChoiceItem key={choice.value} choice={choice} />
			))}
		</SelectGroup>
	);
}

function ChoiceItem({ choice }: { choice: ModelChoice }) {
	return (
		<SelectItem value={choice.value}>
			<AgentIcon presetId={choice.presetId} className="size-3.5" />
			{choice.label}
		</SelectItem>
	);
}

export function TaskModelSelect({
	step,
	onChange,
	delegable,
	codexInstalled,
	disabled,
	label,
}: TaskModelSelectProps) {
	const value = step ? choiceValue(step) : MAIN;
	const offersCodex = delegable && codexInstalled;
	const listed = [
		...GROUPS.newest,
		...GROUPS.pinned,
		...(offersCodex ? GROUPS.codex : []),
	].some((choice) => choice.value === value);
	return (
		<Select
			value={value}
			disabled={disabled}
			onValueChange={(next) =>
				onChange(next === MAIN ? null : stepFromValue(next, step))
			}
		>
			<SelectTrigger
				size="sm"
				aria-label={label}
				className="w-40 rounded-lg border-transparent bg-foreground/[0.06] shadow-none hover:bg-foreground/[0.1] dark:bg-foreground/[0.08] dark:hover:bg-foreground/[0.13]"
			>
				<SelectValue />
			</SelectTrigger>
			<SelectContent align="end" className="max-h-80 min-w-52">
				{step && !listed && <ChoiceItem choice={choiceOf(step)} />}
				{delegable && (
					<SelectItem value={MAIN}>
						<Trans>Main chat</Trans>
					</SelectItem>
				)}
				<ChoiceGroup
					title={<Trans>Claude, always the newest</Trans>}
					choices={GROUPS.newest}
				/>
				{offersCodex && <ChoiceGroup title="Codex" choices={GROUPS.codex} />}
				<ChoiceGroup
					title={<Trans>Claude, exact version</Trans>}
					choices={GROUPS.pinned}
				/>
			</SelectContent>
		</Select>
	);
}
