"use client";

import {
	composerAnswer,
	promptSteer,
	runningTurnId as runningTurn,
	userMessageText,
} from "@dolphin/chat/core";
import type { Decision, UserContent } from "@dolphin/chat/protocol";
import {
	useApprovals,
	useChatSession,
	useQueuedPrompts,
	useTimeline,
} from "@dolphin/chat/react";
import { Button } from "@dolphin/ui/button";
import { Skeleton } from "@dolphin/ui/skeleton";
import { toast } from "@dolphin/ui/sonner";
import { Trans, useLingui } from "@lingui/react/macro";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	type ChatWithPlace,
	chatsQueryKey,
} from "../../../../hooks/useComputerChats";
import type { Computer } from "../../../../hooks/useComputers";
import { useMounted } from "../../../../hooks/useMounted";
import { createChatClient } from "../../../../utils/chatClient";
import { createCommandIds } from "../../../../utils/commandIds";
import { addToDraft } from "../../../../utils/drafts";
import { getHostClient } from "../../../../utils/hostClient";
import { AgentLogo } from "../AgentLogo";
import { Composer } from "../Composer";
import { QueuedPrompts } from "./components/QueuedPrompts";
import { Transcript } from "./components/Transcript";

export function ChatPane({
	chat,
	computer,
	listLoaded,
	onBack,
	onMoved,
	sessionId,
}: {
	/** Null until the list knows it, which a chat opened by its address starts as. */
	chat: ChatWithPlace | null;
	computer: Computer;
	listLoaded: boolean;
	onBack: () => void;
	/** A resumed chat can continue under another id. */
	onMoved: (sessionId: string) => void;
	sessionId: string;
}) {
	const { t } = useLingui();
	const queryClient = useQueryClient();
	const [resuming, setResuming] = useState(false);
	const mounted = useMounted();
	const [commands] = useState(createCommandIds);
	const [client, setClient] = useState(() =>
		createChatClient(computer.url, sessionId),
	);
	const session = useChatSession({ client, hostReady: computer.online });
	const { snapshot } = session;
	// A stream that is open proves more than the list, which a slow relay can get wrong.
	const online = computer.online || session.connection === "open";

	const outbox = useRef(session.outbox);
	outbox.current = session.outbox;
	useEffect(
		() => () => {
			const unsent = outbox.current
				.filter(
					(entry) =>
						entry.state === "failed" ||
						(entry.state === "queued" && entry.attempts === 0),
				)
				.map((entry) => userMessageText(entry))
				.filter(Boolean);
			if (unsent.length > 0) addToDraft(sessionId, unsent);
		},
		[sessionId],
	);

	const timeline = useTimeline(snapshot);
	const approvals = useApprovals(snapshot);
	const queued = useQueuedPrompts(snapshot);
	const loaded = session.status === "ready";
	const state = snapshot.session;
	const runningTurnId = runningTurn(snapshot.turns);
	const stopped = chat !== null && (!chat.live || state?.status === "dead");
	const workspaceId = chat?.scopeId;

	const { respondToApproval, cancelTurn, sendPrompt } = session;
	const respond = useCallback(
		async (approvalId: string, decision: Decision) => {
			try {
				await respondToApproval(approvalId, decision);
				return true;
			} catch {
				toast.error(t({ message: "Your answer didn't arrive. Try again." }));
				return false;
			}
		},
		[respondToApproval, t],
	);

	const wake = async (prompt: string, onSent?: () => void) => {
		if (!workspaceId || resuming) return false;
		setResuming(true);
		try {
			const host = getHostClient(computer.url);
			const resumed = await host.sessions.resume.mutate({
				workspaceId,
				sessionId,
			});
			if ("notice" in resumed && resumed.notice) toast.info(resumed.notice);
			await host.sessions.send.mutate({
				workspaceId,
				sessionId: resumed.sessionId,
				prompt,
				commandId: commands.idFor(resumed.sessionId, prompt),
			});
			commands.done();
			onSent?.();
			await queryClient.invalidateQueries({
				queryKey: chatsQueryKey(computer.url),
			});
			if (mounted.current && resumed.sessionId !== sessionId) {
				onMoved(resumed.sessionId);
			}
			return true;
		} catch (cause) {
			toast.error(t({ message: "Couldn't wake this chat up" }), {
				description: cause instanceof Error ? cause.message : undefined,
			});
			return false;
		} finally {
			setResuming(false);
		}
	};

	// A message sent before the list knew the chat had stopped can only leave by waking it.
	const retry = (clientId: string) => {
		const entry = session.outbox.find((item) => item.clientId === clientId);
		if (!stopped || !entry) {
			session.retryPrompt(clientId);
			return;
		}
		void wake(userMessageText(entry), () => session.discardPrompt(clientId));
	};

	const send = async (text: string) => {
		if (stopped) return wake(text);
		const content: UserContent[] = [{ type: "text", text }];
		// The same rule as the app: text answers a question only when nothing else is pending.
		const pending = approvals.filter((approval) => !approval.parentItemId);
		const [question] = pending;
		const answer =
			pending.length === 1 && question
				? composerAnswer(question, content)
				: null;
		if (question && answer) return respond(question.id, answer);
		for (const approval of pending) {
			void respond(approval.id, { type: "cancel" });
		}
		sendPrompt(
			content,
			promptSteer({
				runningTurnId,
				hasPendingApproval: pending.length > 0,
				steer: false,
				softDefault: true,
			}),
		);
		return true;
	};

	const stop =
		loaded && runningTurnId && !stopped && online
			? () => {
					cancelTurn(runningTurnId, { pauseQueue: true }).catch(() =>
						toast.error(t({ message: "Couldn't stop the agent" })),
					);
				}
			: undefined;

	const title = state?.title || chat?.title;
	const place = [chat?.workspace?.projectName, chat?.workspace?.branch]
		.filter(Boolean)
		.join(" / ");
	const missing = listLoaded && !chat && session.history === "failed";
	const unreachable = !loaded && session.connection === "closed";
	const reconnecting =
		!online || (loaded && !stopped && session.connection !== "open");

	return (
		<div className="flex min-h-0 flex-1 flex-col">
			<header className="flex h-14 shrink-0 items-center gap-3 px-2 md:px-5">
				<Button
					aria-label={t({ message: "Back to chats" })}
					className="size-11 rounded-full md:hidden"
					onClick={onBack}
					size="icon"
					variant="ghost"
				>
					<ArrowLeft className="size-5" />
				</Button>
				{(state?.harness ?? chat?.harness) && (
					<AgentLogo harness={state?.harness ?? chat?.harness} />
				)}
				<div className="min-w-0 flex-1">
					{!title && !loaded && !listLoaded ? (
						<Skeleton className="h-4 w-40" />
					) : (
						<h1 className="truncate font-medium text-sm">
							{title || <Trans>Untitled chat</Trans>}
						</h1>
					)}
					{place && (
						<p className="truncate text-muted-foreground text-xs">{place}</p>
					)}
				</div>
				{reconnecting && (
					<span
						aria-live="polite"
						className="shrink-0 pr-3 text-muted-foreground text-xs"
					>
						{online ? (
							<Trans>Reconnecting</Trans>
						) : (
							<Trans>Computer offline</Trans>
						)}
					</span>
				)}
			</header>

			{!loaded && !online ? (
				<div className="flex flex-1 items-center justify-center p-8 text-center text-muted-foreground text-sm">
					<p className="max-w-[44ch]">
						<Trans>
							This computer is off, asleep or has remote access turned off. Its
							chats come back when it does.
						</Trans>
					</p>
				</div>
			) : missing || unreachable || session.history === "failed" ? (
				<div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center text-sm">
					<p className="text-muted-foreground">
						{missing ? (
							<Trans>This chat is not on that computer anymore.</Trans>
						) : (
							<Trans>Couldn't load this chat.</Trans>
						)}
					</p>
					<Button
						className="h-11 rounded-full px-5"
						onClick={
							missing
								? onBack
								: unreachable
									? () => setClient(createChatClient(computer.url, sessionId))
									: session.retryHistory
						}
						variant="secondary"
					>
						{missing ? <Trans>See the chats</Trans> : <Trans>Try again</Trans>}
					</Button>
				</div>
			) : !loaded ? (
				<div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-5 pt-6">
					<Skeleton className="h-11 w-2/3 self-end rounded-2xl" />
					<Skeleton className="h-4 w-11/12" />
					<Skeleton className="h-4 w-4/5" />
					<Skeleton className="h-4 w-3/5" />
				</div>
			) : (
				<Transcript
					groups={timeline}
					hasOlder={session.hasOlder}
					onDiscard={session.discardPrompt}
					onLoadOlder={session.loadOlder}
					onRequestBodies={session.requestItemBodies}
					onRespond={respond}
					onRetry={retry}
					outbox={session.outbox}
					sessionId={sessionId}
					working={
						online &&
						!stopped &&
						runningTurnId !== null &&
						approvals.length === 0
					}
				/>
			)}

			<div className="mx-auto flex w-full max-w-3xl flex-col gap-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-5 md:pb-5">
				<QueuedPrompts
					onRemove={session.removeQueuedPrompt}
					onResume={
						state?.queuePaused && state.queueControls
							? session.resumeQueue
							: undefined
					}
					prompts={queued}
				/>
				<Composer
					busy={resuming}
					disabled={!loaded || !online || (stopped && !workspaceId)}
					draftKey={sessionId}
					onSend={send}
					onStop={stop}
					placeholder={
						stopped
							? t({ message: "Write to wake this chat up" })
							: runningTurnId
								? t({ message: "Write what comes next" })
								: t({ message: "Reply to the agent" })
					}
				/>
			</div>
		</div>
	);
}
