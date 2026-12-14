import { CLOUD_AGENT_IDS } from "@dolphin/shared/cloud-agent-launch";
import type { HostDb } from "../../../../db";
import { ensurePresetRow } from "../../../../trpc/router/settings/agent-configs";
import {
	dolphinAgentAgentDir,
	trustDolphinAgentWorkspace,
} from "../trustDolphinAgentWorkspace";

export function seedSandboxAgents(
	db: HostDb,
	workspaceRoot: string,
	agentDir: string = dolphinAgentAgentDir(),
): void {
	for (const agent of CLOUD_AGENT_IDS) ensurePresetRow(db, agent);
	try {
		trustDolphinAgentWorkspace(workspaceRoot, agentDir);
	} catch (error) {
		console.warn(
			"[sandbox] could not prepare dolphinagent folder trust",
			error,
		);
	}
}
