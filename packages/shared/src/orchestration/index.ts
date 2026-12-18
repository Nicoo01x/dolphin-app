/**
 * Auto orchestration: which Claude model does each kind of work in a project.
 * The chat's own model writes the code; every other task can go to a subagent
 * that runs on a cheaper model, so its output never enters the main context.
 *
 * Pure module: the host stores and applies plans, the desktop edits them.
 */
import { z } from "zod";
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

const reasonSchema = z.string().trim().max(240).default("");

export const taskAssignmentSchema = z.object({
	/** Null keeps the task in the main chat. */
	step: modelStepSchema.nullable(),
	reason: reasonSchema,
});
export type TaskAssignment = z.infer<typeof taskAssignmentSchema>;

export const orchestrationAssignmentsSchema = z.object({
	code: taskAssignmentSchema,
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
export const ORCHESTRATION_ANSWER_JSON_SCHEMA = {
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
									: [...ORCHESTRATION_MODELS, "main"],
						},
						reason: { type: "string", maxLength: 160 },
					},
				},
			]),
		),
	},
} as const;

const answerTaskSchema = z.object({
	model: z.enum([...ORCHESTRATION_MODELS, "main"]),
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
	if (!answer.success || answer.data.code.model === "main") return null;
	const assign = (task: OrchestrationTask): TaskAssignment => {
		const { model, reason } = answer.data[task];
		return {
			step: model === "main" ? null : { model },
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

/** The subagents a plan defines, each pinned to its model. */
export function orchestrationAgents(
	plan: OrchestrationPlan,
): OrchestrationAgent[] {
	return DELEGATED_TASKS.flatMap((task) => {
		const step = plan.assignments[task].step;
		if (!step || !isSafeModelId(step.model)) return [];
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
	if (agents.length === 0) return "";
	const list = agents
		.map((agent) => `- \`${namespace}${agent.name}\`: ${agent.description}`)
		.join("\n");
	return `## Work split for this project (Dolphin)

The user pays for your tokens from a limited quota, so this project sends routine work to subagents on cheaper models. You keep the decisions, the design and the code that needs judgement. Hand these over with the Agent tool:

${list}

Rules:
- Do not run a full test suite, type check or build yourself. Hand over the exact commands and read only the report.
- Do not set \`model\` when you call them: each one already has its own.
- Give a complete brief (paths, commands, what to return). They do not see this conversation.
- Do not repeat their work. Open only the lines they cite when you need them.
- When a job takes one or two short tool calls, do it yourself: starting a subagent costs more than it saves.
- When one of them fails twice at the same job, do it yourself.`;
}

export type { ModelStep };
