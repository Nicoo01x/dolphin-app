import { presetForAnyHarness } from "@dolphin/chat/core";
import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@dolphin/ui/alert-dialog";
import { Button } from "@dolphin/ui/button";
import { workspaceTrpc } from "@dolphin/workspace-client";
import { Plural, Trans } from "@lingui/react/macro";
import { useMemo, useState } from "react";
import { AgentIcon } from "renderer/components/AgentIcon";
import { useHostProjects } from "renderer/hooks/host-projects/useHostProjects";
import { useHostWorkspaces } from "renderer/routes/_authenticated/providers/HostWorkspacesProvider";
import { getWorkspaceDisplayName } from "renderer/utils/getWorkspaceDisplayName";

export function InterruptedChatsPrompt() {
	const [answered, setAnswered] = useState(false);
	// Hosts that predate the procedure answer with an error; that reads as none.
	const closed = workspaceTrpc.sessions.closedMidTurn.useQuery(undefined, {
		retry: false,
		staleTime: Number.POSITIVE_INFINITY,
		refetchOnWindowFocus: false,
	});
	const resume = workspaceTrpc.sessions.resumeClosedMidTurn.useMutation();
	const keepPaused =
		workspaceTrpc.sessions.keepClosedMidTurnPaused.useMutation();
	const { workspaces } = useHostWorkspaces();
	const { projects } = useHostProjects();

	const chats = useMemo(() => {
		const workspaceById = new Map(workspaces.map((w) => [w.id, w]));
		const projectNameById = new Map(projects.map((p) => [p.id, p.name]));
		return (closed.data ?? []).map((chat) => {
			const workspace = workspaceById.get(chat.workspaceId);
			return {
				sessionId: chat.sessionId,
				title: chat.title,
				// Hosts that predate the field send no harness.
				agentPresetId: chat.harness
					? (presetForAnyHarness(chat.harness) ?? null)
					: null,
				workspaceName: workspace ? getWorkspaceDisplayName(workspace) : null,
				projectName: workspace?.projectId
					? (projectNameById.get(workspace.projectId) ?? null)
					: null,
			};
		});
	}, [closed.data, workspaces, projects]);

	const count = chats.length;
	if (answered || count === 0) return null;

	const pending = resume.isPending || keepPaused.isPending;
	const failed = resume.isError || keepPaused.isError;
	const answer = (action: typeof resume | typeof keepPaused) => {
		if (pending) return;
		action.mutate(undefined, { onSuccess: () => setAnswered(true) });
	};

	return (
		<AlertDialog
			open
			onOpenChange={(open) => {
				if (!open) answer(keepPaused);
			}}
		>
			<AlertDialogContent className="rounded-[22px] border-white/10 bg-background/50 p-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.08),0_24px_64px_rgb(0_0_0/0.4)] backdrop-blur-2xl backdrop-saturate-150 sm:max-w-[380px]">
				<form
					onSubmit={(event) => {
						event.preventDefault();
						answer(resume);
					}}
				>
					<AlertDialogHeader>
						<AlertDialogTitle>
							<Plural
								value={count}
								one="Resume # chat?"
								other="Resume # chats?"
							/>
						</AlertDialogTitle>
						<AlertDialogDescription>
							<Plural
								value={count}
								one="This chat hadn't finished when Dolphin closed"
								other="These chats hadn't finished when Dolphin closed"
							/>
						</AlertDialogDescription>
					</AlertDialogHeader>
					<ul className="mt-4 flex max-h-52 flex-col gap-1 overflow-y-auto">
						{chats.map((chat) => (
							<li
								key={chat.sessionId}
								className="flex items-center gap-3 rounded-[14px] bg-foreground/[0.06] px-3 py-2"
							>
								<span className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-foreground/[0.07]">
									<AgentIcon
										presetId={chat.agentPresetId ?? ""}
										className="size-[18px]"
									/>
								</span>
								<span className="min-w-0 flex-1">
									<span className="block truncate font-medium text-foreground text-sm">
										{chat.title ?? <Trans>Untitled chat</Trans>}
									</span>
									{(chat.projectName || chat.workspaceName) && (
										<span className="block truncate text-muted-foreground text-xs">
											{[chat.projectName, chat.workspaceName]
												.filter(Boolean)
												.join(" / ")}
										</span>
									)}
								</span>
							</li>
						))}
					</ul>
					{failed && (
						<p className="mt-3 text-destructive text-sm">
							<Trans>Something went wrong. Please try again.</Trans>
						</p>
					)}
					<AlertDialogFooter className="mt-4">
						<Button
							type="button"
							variant="ghost"
							size="sm"
							disabled={pending}
							onClick={() => answer(keepPaused)}
						>
							<Trans>Keep paused</Trans>
						</Button>
						<Button type="submit" size="sm" autoFocus disabled={pending}>
							<Trans>Resume</Trans>
						</Button>
					</AlertDialogFooter>
				</form>
			</AlertDialogContent>
		</AlertDialog>
	);
}
