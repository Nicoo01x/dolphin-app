import { presetForAcpHarness } from "@dolphin/chat/core";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { type ComputerChat, getChatRouterClient } from "../../utils/chatClient";
import { getHostClient, type HostWorkspace } from "../../utils/hostClient";
import type { Computer } from "../useComputers";

export type ChatWithPlace = ComputerChat & {
	workspace: HostWorkspace | undefined;
};

const CHATS_POLL_MS = 3_000;
const WORKSPACES_POLL_MS = 30_000;
const CHAT_LIMIT = 100;

export function chatsQueryKey(hostUrl: string) {
	return ["computer", hostUrl, "chats"] as const;
}

export function useComputerChats(computer: Computer | null) {
	const url = computer?.url ?? "";
	const enabled = computer?.online === true;
	const chats = useQuery({
		queryKey: chatsQueryKey(url),
		enabled,
		refetchInterval: CHATS_POLL_MS,
		queryFn: () =>
			getChatRouterClient(url).listSessions.query({ limit: CHAT_LIMIT }),
	});
	const workspaces = useQuery({
		queryKey: ["computer", url, "workspaces"],
		enabled,
		refetchInterval: WORKSPACES_POLL_MS,
		queryFn: () => getHostClient(url).workspace.list.query(),
	});

	const rows = useMemo<ChatWithPlace[] | null>(() => {
		if (!chats.data) return null;
		const byId = new Map(workspaces.data?.map((row) => [row.id, row]));
		return chats.data
			.filter((chat) => presetForAcpHarness(chat.harness) !== undefined)
			.map((chat) => ({ ...chat, workspace: byId.get(chat.scopeId) }))
			.filter((chat) => !workspaces.data || chat.workspace !== undefined);
	}, [chats.data, workspaces.data]);

	return {
		chats: rows,
		workspaces: workspaces.data ?? null,
		failed: chats.isError && !chats.data,
		retry: () => {
			void chats.refetch();
			void workspaces.refetch();
		},
	};
}
