import { errorMessage } from "@dolphin/i18n/errors";
import { workspaceTrpc } from "@dolphin/workspace-client";
import { useState } from "react";
import { useChatPaneActions } from "../../../../providers/ChatPaneActionsProvider";
import { useTurnFailureActions } from "../../../../providers/TurnFailureActionsProvider";
import { useMcpAuthNeeds } from "../../providers/McpAuthNeedsProvider";
import { matchMcpServer, mcpServerLabel } from "../../utils/mcpAuthNeed";
import {
	McpConnectRowView,
	type McpConnectState,
} from "./components/McpConnectRowView";

type Outcome = Exclude<McpConnectState, { kind: "idle" } | { kind: "unknown" }>;

/** Signs in the MCP server a tool call needed, under that call. */
export function McpConnectRow({
	itemId,
	server,
}: {
	itemId: string;
	server: string;
}) {
	const needs = useMcpAuthNeeds();
	const { workspaceId, sessionId } = useChatPaneActions();
	const reconnect = useTurnFailureActions()?.reconnectMcpServer;
	const shown = Boolean(workspaceId) && (needs === null || needs.has(itemId));
	const input = { workspaceId: workspaceId ?? "", sessionId };
	const status = workspaceTrpc.agentTooling.mcpAuthStatus.useQuery(input, {
		enabled: shown,
		staleTime: 60_000,
		refetchOnWindowFocus: false,
		retry: false,
	});
	const login = workspaceTrpc.agentTooling.mcpLogin.useMutation();
	const cancel = workspaceTrpc.agentTooling.mcpLoginCancel.useMutation();
	const [outcome, setOutcome] = useState<Outcome | null>(null);
	const [name, setName] = useState<string | null>(null);

	if (!shown || (!status.data && !outcome)) return null;
	const listed = matchMcpServer(
		server,
		(status.data?.servers ?? []).map((entry) => entry.name),
	);
	const target = name ?? listed;
	const label = mcpServerLabel(target ?? server);
	const state: McpConnectState =
		outcome ?? (target ? { kind: "idle" } : { kind: "unknown" });

	const connect = async () => {
		if (!target) return;
		setName(target);
		setOutcome({ kind: "connecting" });
		try {
			const result = await login.mutateAsync({ ...input, name: target });
			if (result.ok) {
				setOutcome({ kind: "connected" });
				reconnect?.(target);
			} else if (result.cancelled) {
				setOutcome(null);
			} else {
				setOutcome({ kind: "failed", message: result.message });
			}
		} catch (error) {
			setOutcome({ kind: "failed", message: errorMessage(error) });
		}
	};

	return (
		<McpConnectRowView
			label={label}
			state={state}
			onConnect={() => void connect()}
			onCancel={() => {
				if (target) cancel.mutate({ ...input, name: target });
			}}
		/>
	);
}
