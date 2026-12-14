import type { SessionClient } from "@dolphin/chat/client";
import { toast } from "@dolphin/ui/sonner";
import { useLingui } from "@lingui/react/macro";
import { useCallback } from "react";

/** Runs a `!` command in the chat's worktree; false when it did not start. */
export function useRunShell(client: SessionClient, workspaceId: string) {
	const { t } = useLingui();
	return useCallback(
		async (command: string) => {
			try {
				const result = await client.runShell({ workspaceId, command });
				if (result !== "unsupported") return true;
				toast.error(
					t({
						message:
							"This host can't run shell commands yet. Update Dolphin on it.",
					}),
				);
			} catch (error) {
				console.warn("[SessionView] could not run shell command", error);
				toast.error(t({ message: "Couldn't run the shell command" }));
			}
			return false;
		},
		[client, workspaceId, t],
	);
}
