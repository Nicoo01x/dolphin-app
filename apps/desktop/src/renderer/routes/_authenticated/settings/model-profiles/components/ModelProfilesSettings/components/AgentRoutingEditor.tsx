import { getAgentModelSupport } from "@dolphin/shared/agent-models";
import {
	type AgentRouting,
	MAX_FALLBACK_STEPS,
	type ModelProfileRole,
	type ModelStep,
} from "@dolphin/shared/model-profiles";
import { Button } from "@dolphin/ui/button";
import { Trans, useLingui } from "@lingui/react/macro";
import { HiArrowDown, HiArrowUp, HiPlus, HiXMark } from "react-icons/hi2";
import { ModelStepPicker } from "./ModelStepPicker";

/** Only Claude Code takes a separate model for its subagents. */
const SUBAGENT_MODEL_PRESETS = new Set(["claude"]);

interface AgentRoutingEditorProps {
	presetId: string;
	label: string;
	routing: AgentRouting | undefined;
	onChange: (next: AgentRouting) => void;
}

function emptyRouting(): AgentRouting {
	return { fallbacks: [] };
}

/** One agent's roles and its ordered list of models to fall back to. */
export function AgentRoutingEditor({
	presetId,
	label,
	routing,
	onChange,
}: AgentRoutingEditorProps) {
	const { t } = useLingui();
	const current = routing ?? emptyRouting();
	const fallbacks = current.fallbacks;

	const roles: { role: ModelProfileRole; name: string; hint: string }[] = [
		{
			role: "main",
			name: t({ message: "Main" }),
			hint: t({ message: "The model the chat starts with" }),
		},
		...(SUBAGENT_MODEL_PRESETS.has(presetId)
			? [
					{
						role: "subagents" as const,
						name: t({ message: "Subagents" }),
						hint: t({ message: "Default for every subagent it starts" }),
					},
				]
			: []),
		{
			role: "explore",
			name: t({ message: "Explorer" }),
			hint: t({
				message: "Reading and searching the code, with the working method on",
			}),
		},
		{
			role: "verify",
			name: t({ message: "Verifier" }),
			hint: t({
				message:
					"Checking the work before it closes, with the working method on",
			}),
		},
	];

	const setRole = (role: ModelProfileRole, step: ModelStep | undefined) => {
		const next: AgentRouting = { ...current };
		if (step) next[role] = step;
		else delete next[role];
		onChange(next);
	};

	const setFallbacks = (next: ModelStep[]) =>
		onChange({ ...current, fallbacks: next });

	const move = (index: number, delta: -1 | 1) => {
		const target = index + delta;
		if (target < 0 || target >= fallbacks.length) return;
		const next = [...fallbacks];
		[next[index], next[target]] = [next[target], next[index]] as [
			ModelStep,
			ModelStep,
		];
		setFallbacks(next);
	};

	// The next model not already in the chain, so "Add" never makes a dupe.
	const nextUnusedModel = getAgentModelSupport(presetId)?.models.find(
		(option) =>
			option.id !== current.main?.model &&
			!fallbacks.some(
				(step) => step.model.toLowerCase() === option.id.toLowerCase(),
			),
	)?.id;

	return (
		<section className="rounded-lg bg-muted/30 px-4 py-3">
			<h3 className="text-sm font-semibold">{label}</h3>

			<div className="mt-2 divide-y divide-border/60">
				{roles.map(({ role, name, hint }) => (
					<div
						key={role}
						className="flex items-center justify-between gap-6 py-2"
					>
						<div className="min-w-0">
							<div className="text-sm">{name}</div>
							<div className="text-xs text-muted-foreground">{hint}</div>
						</div>
						<ModelStepPicker
							presetId={presetId}
							value={current[role]}
							onChange={(step) => setRole(role, step)}
							unsetLabel={t({ message: "Agent default" })}
							ariaLabel={t({ message: `${label} ${name} model` })}
						/>
					</div>
				))}
			</div>

			<div className="mt-3 border-t border-border/60 pt-3">
				<div className="flex items-start justify-between gap-6">
					<div className="min-w-0">
						<div className="text-sm">
							<Trans>Fallback models</Trans>
						</div>
						<div className="text-xs text-muted-foreground">
							<Trans>
								If the model hits its usage limit, loses sign-in or the provider
								fails, the chat keeps going with the next one.
							</Trans>
						</div>
					</div>
					<Button
						type="button"
						size="sm"
						variant="outline"
						disabled={
							fallbacks.length >= MAX_FALLBACK_STEPS || !nextUnusedModel
						}
						onClick={() => {
							if (nextUnusedModel) {
								setFallbacks([...fallbacks, { model: nextUnusedModel }]);
							}
						}}
					>
						<HiPlus className="mr-1.5 h-3.5 w-3.5" />
						<Trans>Add</Trans>
					</Button>
				</div>

				{fallbacks.length > 0 && (
					<ol className="mt-2 space-y-1.5">
						{fallbacks.map((step, index) => (
							<li
								key={`${step.model}-${index}`}
								className="flex items-center gap-2"
							>
								<span className="w-5 text-right text-xs tabular-nums text-muted-foreground">
									{index + 1}
								</span>
								<ModelStepPicker
									presetId={presetId}
									value={step}
									required
									unsetLabel=""
									excludeModels={[
										...(current.main?.model ? [current.main.model] : []),
										...fallbacks
											.filter((_, other) => other !== index)
											.map((other) => other.model),
									]}
									ariaLabel={t({
										message: `Fallback ${index + 1} model`,
									})}
									onChange={(next) => {
										if (!next) return;
										const copy = [...fallbacks];
										copy[index] = next;
										setFallbacks(copy);
									}}
								/>
								<div className="ml-auto flex items-center">
									<Button
										type="button"
										size="icon"
										variant="ghost"
										className="h-7 w-7"
										disabled={index === 0}
										onClick={() => move(index, -1)}
										aria-label={t({ message: "Move up" })}
									>
										<HiArrowUp className="h-3.5 w-3.5" />
									</Button>
									<Button
										type="button"
										size="icon"
										variant="ghost"
										className="h-7 w-7"
										disabled={index === fallbacks.length - 1}
										onClick={() => move(index, 1)}
										aria-label={t({ message: "Move down" })}
									>
										<HiArrowDown className="h-3.5 w-3.5" />
									</Button>
									<Button
										type="button"
										size="icon"
										variant="ghost"
										className="h-7 w-7"
										onClick={() =>
											setFallbacks(fallbacks.filter((_, i) => i !== index))
										}
										aria-label={t({ message: "Remove" })}
									>
										<HiXMark className="h-3.5 w-3.5" />
									</Button>
								</div>
							</li>
						))}
					</ol>
				)}
			</div>
		</section>
	);
}
