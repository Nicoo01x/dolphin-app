import { homedir } from "node:os";
import { cliFloor } from "../chat-v3/acpCatalogue";
import { resolveAgentCli } from "../chat-v3/agentCli";
import { buildChatAgentEnv } from "../chat-v3/agentEnv";
import type { HostDb } from "../db";

const CHECK_AGAIN_MS = 60_000;

let last: { at: number; installed: Promise<boolean> } | null = null;

/** True when a Claude chat on this machine can hand work to `codex exec`. */
export function codexInstalled(db: HostDb): Promise<boolean> {
	if (last && Date.now() - last.at < CHECK_AGAIN_MS) return last.installed;
	const installed = resolveAgentCli({
		binary: "codex",
		...cliFloor("codex-acp"),
		// Claude's env: it is the chat that runs the command.
		env: () =>
			buildChatAgentEnv({
				db,
				cwd: homedir(),
				workspaceId: "",
				presetId: "claude",
			}),
	}).then(
		() => true,
		() => false,
	);
	last = { at: Date.now(), installed };
	return installed;
}
