import { homedir } from "node:os";
import { join } from "node:path";
import { resolveAgentBinary } from "@dolphin/agent-setup/agent-binary";
import type { McpServerEntry } from "@dolphin/shared/mcp-servers";
import type { SlashCommand } from "@dolphin/shared/slash-commands";
import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { buildChatAgentEnv } from "../../../chat-v3/agentEnv";
import { workspaces } from "../../../db/schema";
import { resolveHostAgentConfig } from "../../../terminal-agents/agent-config";
import type { HostServiceContext } from "../../../types";
import { protectedProcedure, queryProcedure, router } from "../../index";
import { resolveDefaultAccountEnv } from "../usage/default-account";
import { listAgentSlashCommands } from "./discovery";
import { type McpAuthServer, type McpLoginResult, mcpAuth } from "./mcp-auth";
import { isMcpServerAgent, listMcpServers } from "./mcp-servers";

// Declaration emit: the procedure's return
// type must be nameable from dist-types, and shared is runtime-neutral so
// mobile can resolve it.
export type { McpServerEntry } from "@dolphin/shared/mcp-servers";
export type { SlashCommand } from "@dolphin/shared/slash-commands";
export type { McpAuthServer, McpLoginResult } from "./mcp-auth";

function findWorkspace(ctx: HostServiceContext, workspaceId: string) {
	const workspace = ctx.db.query.workspaces
		.findFirst({ where: eq(workspaces.id, workspaceId) })
		.sync();
	if (!workspace) {
		throw new TRPCError({
			code: "NOT_FOUND",
			message: `Workspace ${workspaceId} not found on this host`,
		});
	}
	return workspace;
}

function chatAgentConfigId(
	ctx: HostServiceContext,
	input: { workspaceId: string; agent: string; sessionId?: string },
	resolvedConfigId: string | undefined,
): string | undefined {
	const chat = input.sessionId
		? ctx.runtime?.chat?.()?.sessions.get(input.sessionId)
		: null;
	if (chat && chat.scopeId === input.workspaceId) {
		return chat.agentConfigId ?? undefined;
	}
	return resolvedConfigId === input.agent ? resolvedConfigId : undefined;
}

const mcpAuthInput = z.object({
	workspaceId: z.string(),
	sessionId: z.string().optional(),
});

/** Claude Code as the chat launches it: same folder, same account. */
async function claudeMcpContext(
	ctx: HostServiceContext,
	input: { workspaceId: string; sessionId?: string },
) {
	const workspace = findWorkspace(ctx, input.workspaceId);
	const env = await buildChatAgentEnv({
		db: ctx.db,
		cwd: workspace.worktreePath,
		workspaceId: input.workspaceId,
		agentConfigId: chatAgentConfigId(
			ctx,
			{ ...input, agent: "claude" },
			undefined,
		),
		presetId: "claude",
	});
	const command =
		env.CLAUDE_CODE_EXECUTABLE?.trim() ||
		resolveAgentBinary("claude", env.PATH ?? "")?.path ||
		null;
	return {
		key: `${input.workspaceId}\0${env.CLAUDE_CONFIG_DIR ?? ""}`,
		context: { command, cwd: workspace.worktreePath, env },
	};
}

export const agentToolingRouter = router({
	/**
	 * The slash commands and skills the given agent can use in this
	 * workspace. `agent` is a presetId ("claude") or a hostAgentConfigs
	 * instance UUID; agents without discovery support return an empty list,
	 * which composers read as "no menu".
	 */
	listSlashCommands: queryProcedure
		.input(z.object({ workspaceId: z.string(), agent: z.string() }))
		.query(async ({ ctx, input }): Promise<SlashCommand[]> => {
			const workspace = findWorkspace(ctx, input.workspaceId);
			const config = resolveHostAgentConfig(ctx.db, input.agent);
			const presetId = config?.presetId ?? input.agent;
			// Same precedence as the agent launch itself: the config's own env
			// wins over the host-default account, so discovery reads the config
			// dir the CLI will actually run with.
			const env = {
				...resolveDefaultAccountEnv(ctx.db, presetId),
				...(config?.env ?? {}),
			};
			return listAgentSlashCommands({
				worktreePath: workspace.worktreePath,
				agentId: input.agent,
				presetId,
				env,
			});
		}),

	listMcpServers: queryProcedure
		.input(
			z.object({
				workspaceId: z.string(),
				agent: z.string(),
				sessionId: z.string().optional(),
				refresh: z.boolean().optional(),
			}),
		)
		.query(
			async ({
				ctx,
				input,
			}): Promise<{ servers: McpServerEntry[]; supported: boolean }> => {
				const workspace = findWorkspace(ctx, input.workspaceId);
				const config = resolveHostAgentConfig(ctx.db, input.agent);
				const presetId = config?.presetId ?? input.agent;
				if (!isMcpServerAgent(presetId))
					return { servers: [], supported: false };
				const home = homedir();
				const env = await buildChatAgentEnv({
					db: ctx.db,
					cwd: workspace.worktreePath,
					workspaceId: input.workspaceId,
					agentConfigId: chatAgentConfigId(ctx, input, config?.id),
					presetId,
				});
				const claudeDir = env.CLAUDE_CONFIG_DIR?.trim();
				const codexHome = env.CODEX_HOME?.trim();
				const servers = await listMcpServers({
					worktreePath: workspace.worktreePath,
					agent: presetId,
					refresh: input.refresh,
					paths: {
						homeDir: home,
						claudeStatePath: claudeDir
							? join(claudeDir, ".claude.json")
							: join(home, ".claude.json"),
						claudeSettingsPath: claudeDir
							? join(claudeDir, "settings.json")
							: join(home, ".claude", "settings.json"),
						codexConfigPath: join(
							codexHome || join(home, ".codex"),
							"config.toml",
						),
					},
				});
				return { servers, supported: true };
			},
		),

	/** Claude Code MCP servers that need a sign-in, from `claude mcp list`. */
	mcpAuthStatus: queryProcedure
		.meta({ timeoutMs: 60_000 })
		.input(mcpAuthInput.extend({ refresh: z.boolean().optional() }))
		.query(async ({ ctx, input }): Promise<{ servers: McpAuthServer[] }> => {
			const { key, context } = await claudeMcpContext(ctx, input);
			return {
				servers: await mcpAuth.status(key, context, input.refresh),
			};
		}),

	/** Runs `claude mcp login <name>`, which waits for the browser sign-in. */
	mcpLogin: protectedProcedure
		.input(mcpAuthInput.extend({ name: z.string().min(1) }))
		.mutation(async ({ ctx, input }): Promise<McpLoginResult> => {
			const { key, context } = await claudeMcpContext(ctx, input);
			return mcpAuth.login(key, input.name, context);
		}),

	mcpLoginCancel: protectedProcedure
		.input(mcpAuthInput.extend({ name: z.string().min(1) }))
		.mutation(async ({ ctx, input }): Promise<{ cancelled: boolean }> => {
			const { key } = await claudeMcpContext(ctx, input);
			return { cancelled: mcpAuth.cancelLogin(key, input.name) };
		}),
});
