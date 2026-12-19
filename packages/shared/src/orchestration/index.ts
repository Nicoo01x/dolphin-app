/**
 * Auto orchestration: which model does each kind of work in a project. The
 * chat's own Claude model writes the code; every other task can go to a subagent
 * on a cheaper Claude model, or to Codex, so its output never enters the main
 * context.
 *
 * Pure module: the host stores and applies plans, the desktop edits them.
 */
import { z } from "zod";
import { getAgentModelSupport } from "../agent-models";
import {
	isSafeModelId,
	type ModelStep,
	modelStepSchema,
} from "../model-profiles";

export const ORCHESTRATION_MODES = ["off", "suggest", "auto"] as const;
export type OrchestrationMode = (typeof ORCHESTRATION_MODES)[number];
export const orchestrationModeSchema = z.enum(ORCHESTRATION_MODES);

export const DELEGATED_TASKS = [
	"tests",
	"explore",
	"mechanical",
	"docs",
	"review",
] as const;
export type DelegatedTask = (typeof DELEGATED_TASKS)[number];
export const ORCHESTRATION_TASKS = ["code", ...DELEGATED_TASKS] as const;
export type OrchestrationTask = (typeof ORCHESTRATION_TASKS)[number];

/** Aliases, so a plan follows the newest release of each family. */
export const ORCHESTRATION_MODELS = [
	"fable",
	"opus",
	"sonnet",
	"haiku",
] as const;

/** Families worth delegating to; the top one costs as much as the main chat. */
const CODEX_FAMILIES = ["sol", "terra", "luna"];
const CODEX_PREFIX = "codex/";

/** Newest Codex model of each delegable family, as the analysis names them. */
export function codexAnalysisModels(): string[] {
	const models = getAgentModelSupport("codex")?.models ?? [];
	return CODEX_FAMILIES.flatMap((family) => {
		// The catalog lists the newest release first.
		const newest = models.find(({ id }) => id.endsWith(`-${family}`));
		return newest ? [`${CODEX_PREFIX}${newest.id}`] : [];
	});
}

const reasonSchema = z.string().trim().max(240).default("");

export const orchestrationStepSchema = modelStepSchema.extend({
	/** Who runs it; absent means a Claude subagent. */
	agent: z.literal("codex").optional(),
});
export type OrchestrationStep = z.infer<typeof orchestrationStepSchema>;

export const taskAssignmentSchema = z.object({
	/** Null keeps the task in the main chat. */
	step: orchestrationStepSchema.nullable(),
	reason: reasonSchema,
});
export type TaskAssignment = z.infer<typeof taskAssignmentSchema>;

export const orchestrationAssignmentsSchema = z.object({
	// The chat itself, and the plan only applies to Claude chats.
	code: taskAssignmentSchema.refine(({ step }) => step?.agent !== "codex"),
	tests: taskAssignmentSchema,
	explore: taskAssignmentSchema,
	mechanical: taskAssignmentSchema,
	docs: taskAssignmentSchema,
	review: taskAssignmentSchema,
});
export type OrchestrationAssignments = z.infer<
	typeof orchestrationAssignmentsSchema
>;

export const orchestrationPlanSchema = z.object({
	summary: z.string().trim().max(400),
	assignments: orchestrationAssignmentsSchema,
});
export type OrchestrationPlan = z.infer<typeof orchestrationPlanSchema>;

export function parseOrchestrationPlan(
	raw: string | null | undefined,
): OrchestrationPlan | null {
	if (!raw) return null;
	try {
		const parsed = orchestrationPlanSchema.safeParse(JSON.parse(raw));
		return parsed.success ? parsed.data : null;
	} catch {
		return null;
	}
}

/** What the analysis must answer with, as JSON Schema for `claude --json-schema`. */
export const orchestrationAnswerJsonSchema = (useCodex: boolean) => ({
	type: "object",
	additionalProperties: false,
	required: ["summary", ...ORCHESTRATION_TASKS],
	properties: {
		summary: { type: "string", maxLength: 300 },
		...Object.fromEntries(
			ORCHESTRATION_TASKS.map((task) => [
				task,
				{
					type: "object",
					additionalProperties: false,
					required: ["model", "reason"],
					properties: {
						model: {
							type: "string",
							enum:
								task === "code"
									? [...ORCHESTRATION_MODELS]
									: [
											...ORCHESTRATION_MODELS,
											...(useCodex ? codexAnalysisModels() : []),
											"main",
										],
						},
						reason: { type: "string", maxLength: 160 },
					},
				},
			]),
		),
	},
});

const answerTaskSchema = z.object({
	model: z
		.string()
		.refine(
			(model) =>
				model === "main" ||
				(ORCHESTRATION_MODELS as readonly string[]).includes(model) ||
				codexAnalysisModels().includes(model),
		),
	reason: z.string(),
});
const answerSchema = z.object({
	summary: z.string(),
	code: answerTaskSchema,
	tests: answerTaskSchema,
	explore: answerTaskSchema,
	mechanical: answerTaskSchema,
	docs: answerTaskSchema,
	review: answerTaskSchema,
});

/** Turns the model's answer into a plan; null when it is not a usable answer. */
export function planFromAnswer(raw: unknown): OrchestrationPlan | null {
	const answer = answerSchema.safeParse(raw);
	if (
		!answer.success ||
		!(ORCHESTRATION_MODELS as readonly string[]).includes(
			answer.data.code.model,
		)
	)
		return null;
	const stepOf = (model: string): OrchestrationStep | null => {
		if (model === "main") return null;
		return model.startsWith(CODEX_PREFIX)
			? { agent: "codex", model: model.slice(CODEX_PREFIX.length) }
			: { model };
	};
	const assign = (task: OrchestrationTask): TaskAssignment => {
		const { model, reason } = answer.data[task];
		return {
			step: stepOf(model),
			reason: reason.trim().slice(0, 240),
		};
	};
	return {
		summary: answer.data.summary.trim().slice(0, 400),
		assignments: {
			code: assign("code"),
			tests: assign("tests"),
			explore: assign("explore"),
			mechanical: assign("mechanical"),
			docs: assign("docs"),
			review: assign("review"),
		},
	};
}

export interface OrchestrationAgent {
	name: string;
	description: string;
	prompt: string;
	model: string;
	effort?: string;
	/** Absent means every tool the chat has. */
	tools?: string[];
}

const READ_TOOLS = ["Read", "Grep", "Glob"];
const RUN_TOOLS = ["Bash", "PowerShell", ...READ_TOOLS];

const AGENT_SPECS: Record<
	DelegatedTask,
	Pick<OrchestrationAgent, "name" | "description" | "prompt" | "tools">
> = {
	tests: {
		name: "dolphin-tests",
		description:
			"Runs tests, type checks, linters and builds, and reports only what failed. Use it for every check whose output is long.",
		prompt:
			"Run the checks you are given. If no command is named, find the project's own in its instructions file or manifest. Do not edit files. Answer with one line per command: the command and pass or fail. For each failure add the test name, file:line and the shortest part of the message that explains it. Never paste full logs.",
		tools: RUN_TOOLS,
	},
	explore: {
		name: "dolphin-explore",
		description:
			"Finds where something lives or how it works across many files. Use it when an answer needs more than a few reads.",
		prompt:
			"Answer the question by reading the code. Do not edit files. Answer with the conclusion first, then the file:line references that support it. Do not paste whole files.",
		tools: READ_TOOLS,
	},
	mechanical: {
		name: "dolphin-mechanical",
		description:
			"Applies repetitive edits that are already decided: renames, moves, boilerplate, translations, the same change in many files.",
		prompt:
			"Apply exactly the change you are given, in every place it applies. Do not redesign or fix anything else. If a case does not fit the instructions, leave it and report it. Answer with the files you changed and the cases you left.",
	},
	docs: {
		name: "dolphin-docs",
		description:
			"Writes or updates documentation, changelogs, comments and commit messages from finished code.",
		prompt:
			"Write the text you are asked for, in the project's existing voice and language. Read the code first and state only what it does. Do not change code. Answer with the files you changed.",
	},
	review: {
		name: "dolphin-review",
		description:
			"Reads a finished change with fresh eyes and reports real defects. Use it once, before closing a risky change.",
		prompt:
			"Review the change you are given. Do not edit files. Report only defects that break behaviour, lose data or open a security hole, each with file:line and the input that triggers it. Say so plainly when there are none.",
		tools: RUN_TOOLS,
	},
};

/** Tasks whose Codex run may write files; the rest only read. */
const CODEX_WRITES = new Set<DelegatedTask>(["tests", "mechanical", "docs"]);

interface CodexTask {
	task: DelegatedTask;
	step: OrchestrationStep;
}

function codexTasks(plan: OrchestrationPlan): CodexTask[] {
	return DELEGATED_TASKS.flatMap((task) => {
		const step = plan.assignments[task].step;
		return step?.agent === "codex" && isSafeModelId(step.model)
			? [{ task, step }]
			: [];
	});
}

/**
 * Only the last message reaches stdout, so the run's own output never enters
 * the chat. Hooks stay off: Dolphin's would report this run as the chat itself.
 */
function codexCommand({ task, step }: CodexTask): string {
	const effort =
		step.effort && isSafeModelId(step.effort)
			? ` -c model_reasoning_effort=${step.effort}`
			: "";
	const sandbox = CODEX_WRITES.has(task) ? "workspace-write" : "read-only";
	return `codex exec --ephemeral --disable hooks --color never -s ${sandbox} -m ${step.model}${effort} -`;
}

function codexPrompt(tasks: CodexTask[]): string {
	const list = tasks
		.map(({ task, step }) => {
			const { description, prompt } = AGENT_SPECS[task];
			return `- ${description}
  Command: \`${codexCommand({ task, step })}\`
  Start the brief with: "${prompt}"`;
		})
		.join("\n");
	return `Hand these over to Codex, a separate agent with its own quota, by running its command in this project's folder:

${list}

Send the brief on stdin and drop stderr, which only carries progress. In Bash: \`<command> 2>/dev/null <<'BRIEF'\`, the brief, and a last line with \`BRIEF\`. In PowerShell: pipe a single-quoted here-string into \`<command> 2>$null\`. What it prints is the report.
- Allow at least 10 minutes, or run it in the background when you have something else to do.
- It has no network and can only write inside the project. Do not widen its sandbox.
- If \`codex\` is missing, signed out, out of quota or blocked, do that job yourself and tell the user once.`;
}

/** The subagents a plan defines, each pinned to its model. */
export function orchestrationAgents(
	plan: OrchestrationPlan,
): OrchestrationAgent[] {
	return DELEGATED_TASKS.flatMap((task) => {
		const step = plan.assignments[task].step;
		if (!step || step.agent === "codex" || !isSafeModelId(step.model))
			return [];
		return [
			{
				...AGENT_SPECS[task],
				model: step.model,
				...(step.effort ? { effort: step.effort } : {}),
			},
		];
	});
}

/** What the chat's own model is told; empty when nothing is delegated. */
export function orchestrationPrompt(
	plan: OrchestrationPlan,
	/** Prefix Claude Code puts on agents that come from a plugin. */
	namespace = "",
): string {
	const agents = orchestrationAgents(plan);
	const codex = codexTasks(plan);
	if (agents.length === 0 && codex.length === 0) return "";
	const list = agents
		.map((agent) => `- \`${namespace}${agent.name}\`: ${agent.description}`)
		.join("\n");
	const handovers = [
		...(agents.length > 0
			? [
					`Hand these over with the Agent tool. Do not set \`model\`: each one already has its own.\n\n${list}`,
				]
			: []),
		...(codex.length > 0 ? [codexPrompt(codex)] : []),
	].join("\n\n");
	const testsRule = plan.assignments.tests.step
		? "- Do not run a full test suite, type check or build yourself. Hand over the exact commands and read only the report.\n"
		: "";
	return `## Work split for this project (Dolphin)

The user pays for your tokens from a limited quota, so this project sends routine work to cheaper models. You keep the decisions, the design and the code that needs judgement.

${handovers}

Rules:
${testsRule}- Give a complete brief (paths, commands, what to return). They do not see this conversation.
- Do not repeat their work. Open only the lines they cite when you need them.
- When a job takes one or two short tool calls, do it yourself: starting another agent costs more than it saves.
- When one of them fails twice at the same job, do it yourself.`;
}

export type { ModelStep };
