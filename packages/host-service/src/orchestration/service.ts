import type { OrchestrationPlan } from "@dolphin/shared/orchestration";
import { cliFloor } from "../chat-v3/acpCatalogue";
import { resolveAgentCli } from "../chat-v3/agentCli";
import { buildChatAgentEnv } from "../chat-v3/agentEnv";
import type { HostDb } from "../db";
import { getLocalProject } from "../projects/local-project-store";
import { type ProjectInventory, readInventory, runAnalysis } from "./analyze";
import { codexInstalled } from "./codex";
import {
	readOrchestrationMode,
	readStoredPlan,
	readUseCodex,
	type StoredPlan,
	writeStoredPlan,
} from "./store";

const REFRESH_AFTER_MS = 7 * 24 * 60 * 60_000;

export type AnalyzeProject = (input: {
	db: HostDb;
	projectId: string;
	cwd: string;
	inventory: ProjectInventory;
	language: string;
	useCodex: boolean;
}) => Promise<OrchestrationPlan>;

const analyzeWithClaude: AnalyzeProject = async ({
	db,
	projectId,
	cwd,
	inventory,
	language,
	useCodex,
}) => {
	const cli = await resolveAgentCli({
		binary: "claude",
		...cliFloor("claude-acp"),
		env: () =>
			buildChatAgentEnv({
				db,
				cwd,
				workspaceId: "",
				projectId,
				presetId: "claude",
			}),
	});
	return runAnalysis({
		command: cli.command,
		env: cli.env,
		cwd,
		inventory,
		language,
		useCodex,
	});
};

interface AnalysisState {
	running: boolean;
	error: string | null;
}

/**
 * Runs at most one analysis per project and remembers how the last one ended.
 * In memory on purpose: a restart is a fair moment to try again.
 */
export class OrchestrationAnalyses {
	private readonly states = new Map<string, AnalysisState>();

	constructor(
		private readonly analyze: AnalyzeProject = analyzeWithClaude,
		private readonly inventory: typeof readInventory = readInventory,
		private readonly now: () => number = Date.now,
	) {}

	state(projectId: string): AnalysisState {
		return this.states.get(projectId) ?? { running: false, error: null };
	}

	/** True when the mode asks for an analysis the project does not have yet. */
	async wanted(db: HostDb, projectId: string): Promise<boolean> {
		const mode = readOrchestrationMode(db);
		const { running, error } = this.state(projectId);
		if (mode === "off" || running || error) return false;
		const stored = readStoredPlan(db, projectId);
		if (!stored) return true;
		if (
			mode !== "auto" ||
			stored.edited ||
			stored.status !== "applied" ||
			this.now() - stored.analyzedAt < REFRESH_AFTER_MS
		)
			return false;
		const project = getLocalProject(db, projectId);
		if (!project) return false;
		const current = await this.inventory(project.repoPath).catch(() => null);
		return current !== null && current.fingerprint !== stored.fingerprint;
	}

	/** Starts the analysis and returns at once; `state` says when it ends. */
	start(db: HostDb, projectId: string, language: string): Promise<void> | null {
		if (this.state(projectId).running) return null;
		const project = getLocalProject(db, projectId);
		if (!project) return null;
		this.states.set(projectId, { running: true, error: null });
		return this.run(db, projectId, project.repoPath, language).then(
			() => {
				this.states.set(projectId, { running: false, error: null });
			},
			(error: unknown) => {
				console.warn("[orchestration] analysis failed", error);
				this.states.set(projectId, {
					running: false,
					error: error instanceof Error ? error.message : String(error),
				});
			},
		);
	}

	private async run(
		db: HostDb,
		projectId: string,
		cwd: string,
		language: string,
	): Promise<void> {
		const inventory = await this.inventory(cwd);
		const plan = await this.analyze({
			db,
			projectId,
			cwd,
			inventory,
			language,
			useCodex: readUseCodex(db) && (await codexInstalled(db)),
		});
		// The project may have been deleted while Claude was reading it.
		if (!getLocalProject(db, projectId)) return;
		const stored: StoredPlan = {
			projectId,
			plan,
			status: readOrchestrationMode(db) === "auto" ? "applied" : "suggested",
			edited: false,
			fingerprint: inventory.fingerprint,
			analyzedAt: this.now(),
		};
		writeStoredPlan(db, stored);
	}
}

export const orchestrationAnalyses = new OrchestrationAnalyses();
