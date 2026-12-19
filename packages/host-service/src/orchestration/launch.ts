import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { resolveAppHomeDir } from "@dolphin/agent-setup/paths";
import {
	type OrchestrationAgent,
	type OrchestrationPlan,
	orchestrationAgents,
	orchestrationPrompt,
} from "@dolphin/shared/orchestration";
import type { HostDb } from "../db";
import { activeWorkspacePlan } from "./store";

const PLUGIN_NAME = "dolphin-split";

/** `_meta` claude-agent-acp reads on session/new and session/load. */
export function orchestrationSessionMeta(
	plan: OrchestrationPlan,
): Record<string, unknown> | undefined {
	const prompt = orchestrationPrompt(plan);
	if (!prompt) return undefined;
	const agents = orchestrationAgents(plan);
	return {
		systemPrompt: { append: prompt },
		claudeCode: {
			options: {
				agents: Object.fromEntries(
					agents.map(({ name, ...definition }) => [name, definition]),
				),
			},
		},
	};
}

export function workspaceSessionMeta(
	db: HostDb,
	workspaceId: string,
): Record<string, unknown> | undefined {
	const active = activeWorkspacePlan(db, workspaceId);
	return active ? orchestrationSessionMeta(active.plan) : undefined;
}

function agentFile(agent: OrchestrationAgent): string {
	return [
		"---",
		`name: ${agent.name}`,
		`description: ${JSON.stringify(agent.description)}`,
		`model: ${agent.model}`,
		...(agent.effort ? [`effort: ${agent.effort}`] : []),
		...(agent.tools ? [`tools: ${agent.tools.join(", ")}`] : []),
		"---",
		"",
		agent.prompt,
		"",
	].join("\n");
}

/** Writes the plan as a Claude Code plugin, which is what a terminal launch can load. */
export function writeOrchestrationPlugin(
	dir: string,
	plan: OrchestrationPlan,
): { pluginDir: string; promptFile: string } | null {
	const prompt = orchestrationPrompt(plan, `${PLUGIN_NAME}:`);
	if (!prompt) return null;
	const agents = orchestrationAgents(plan);
	const agentsDir = join(dir, "agents");
	mkdirSync(join(dir, ".claude-plugin"), { recursive: true });
	mkdirSync(agentsDir, { recursive: true });
	writeFileSync(
		join(dir, ".claude-plugin", "plugin.json"),
		JSON.stringify({
			name: PLUGIN_NAME,
			version: "1.0.0",
			description: "Work split between models, written by Dolphin",
		}),
	);
	const wanted = new Set(agents.map((agent) => `${agent.name}.md`));
	for (const file of readdirSync(agentsDir)) {
		if (!wanted.has(file)) rmSync(join(agentsDir, file), { force: true });
	}
	for (const agent of agents) {
		writeFileSync(join(agentsDir, `${agent.name}.md`), agentFile(agent));
	}
	const promptFile = join(dir, "work-split.md");
	writeFileSync(promptFile, prompt);
	return { pluginDir: dir, promptFile };
}

/** Extra `claude` arguments for a terminal; empty when no plan applies. */
export function orchestrationTerminalArgs(
	db: HostDb,
	workspaceId: string,
): string[] {
	const active = activeWorkspacePlan(db, workspaceId);
	if (!active) return [];
	try {
		const written = writeOrchestrationPlugin(
			join(resolveAppHomeDir(), "orchestration", active.projectId),
			active.plan,
		);
		return written
			? [
					"--plugin-dir",
					written.pluginDir,
					"--append-system-prompt-file",
					written.promptFile,
				]
			: [];
	} catch (error) {
		console.warn("[orchestration] terminal launch without the plan", error);
		return [];
	}
}
