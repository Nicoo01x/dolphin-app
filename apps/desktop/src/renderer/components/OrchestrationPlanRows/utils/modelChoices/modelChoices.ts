import { getAgentModelSupport } from "@dolphin/shared/agent-models";
import {
	ORCHESTRATION_MODELS,
	type OrchestrationStep,
} from "@dolphin/shared/orchestration";

export interface ModelChoice {
	value: string;
	presetId: "claude" | "codex";
	label: string;
}

const modelsOf = (presetId: ModelChoice["presetId"]) =>
	getAgentModelSupport(presetId)?.models ?? [];

/** What the select holds for a step: agent and model in one string. */
export function choiceValue(step: OrchestrationStep): string {
	return `${step.agent ?? "claude"}:${step.model}`;
}

/** The step a picked value stands for; the effort stays when the agent does. */
export function stepFromValue(
	value: string,
	previous: OrchestrationStep | null,
): OrchestrationStep {
	const [presetId, ...rest] = value.split(":");
	const model = rest.join(":");
	const agent = presetId === "codex" ? ("codex" as const) : undefined;
	const effort = previous?.agent === agent ? previous?.effort : undefined;
	return { ...(agent ? { agent } : {}), model, ...(effort ? { effort } : {}) };
}

/** An alias reads as the release it runs today: "Opus 5.5", not "Opus". */
function claudeLabel(id: string): string {
	const models = modelsOf("claude");
	// The catalog lists the newest release of each family first.
	const release =
		models.find((option) => option.id.startsWith(`claude-${id}-`)) ??
		models.find((option) => option.id === id);
	return release?.label ?? id;
}

const claudeChoice = (id: string): ModelChoice => ({
	value: choiceValue({ model: id }),
	presetId: "claude",
	label: claudeLabel(id),
});

export function choiceOf(step: OrchestrationStep): ModelChoice {
	if (step.agent !== "codex") return claudeChoice(step.model);
	const known = modelsOf("codex").find(({ id }) => id === step.model);
	return {
		value: choiceValue(step),
		presetId: "codex",
		label: known?.label ?? step.model,
	};
}

/** Every model a task can use: newest of each family, exact releases, Codex. */
export function modelGroups(): Record<
	"newest" | "pinned" | "codex",
	ModelChoice[]
> {
	return {
		newest: ORCHESTRATION_MODELS.map(claudeChoice),
		pinned: modelsOf("claude")
			.filter(({ id }) => id.startsWith("claude-"))
			.map(({ id }) => claudeChoice(id)),
		codex: modelsOf("codex").map(({ id }) =>
			choiceOf({ agent: "codex", model: id }),
		),
	};
}
