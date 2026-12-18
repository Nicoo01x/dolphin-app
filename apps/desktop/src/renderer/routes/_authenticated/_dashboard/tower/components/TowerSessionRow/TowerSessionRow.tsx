import { useFormat } from "@dolphin/i18n/react";
import { AGENT_LABELS, type AgentType } from "@dolphin/shared/agent-command";
import { Button } from "@dolphin/ui/button";
import { Input } from "@dolphin/ui/input";
import { toast } from "@dolphin/ui/sonner";
import { plural } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type FormEvent, useRef, useState } from "react";
import { HiArrowUpRight, HiOutlineChatBubbleLeft } from "react-icons/hi2";
import { AgentIcon } from "renderer/components/AgentIcon";
import { useNow } from "renderer/hooks/useNow";
import { getHostServiceClientByUrl } from "renderer/lib/host-service-client";
import { navigateToWorkspace } from "renderer/routes/_authenticated/_dashboard/utils/workspace-navigation";
import { StatusIndicator } from "renderer/screens/main/components/StatusIndicator";
import type { TowerSession } from "../../hooks/useTowerSessions";

interface TowerSessionRowProps {
	session: TowerSession;
	hostUrl: string;
	workspaceName: string;
	projectName: string | null;
}

const ACTION_CLASS =
	"flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** One running agent: what it is doing, where, and a way to answer it. */
export function TowerSessionRow({
	session,
	hostUrl,
	workspaceName,
	projectName,
}: TowerSessionRowProps) {
	const { t } = useLingui();
	const navigate = useNavigate();
	const now = useNow(30_000);
	const { formatAge } = useFormat();
	const [isReplying, setIsReplying] = useState(false);
	const [text, setText] = useState("");
	const inputRef = useRef<HTMLInputElement>(null);

	const agentName =
		AGENT_LABELS[session.agentId as AgentType] ?? session.agentId;
	const statusText = {
		permission: t({ message: "Waiting for your permission" }),
		failed: t({ message: "Stopped with an error" }),
		working: t({ message: "Working" }),
		review: t({ message: "Finished, not reviewed yet" }),
		idle: t({ message: "Idle" }),
	}[session.status];

	const progress = [
		session.subagents > 0 &&
			t({
				message: plural(session.subagents, {
					one: "# subagent",
					other: "# subagents",
				}),
			}),
		session.backgroundTasks > 0 &&
			t({
				message: plural(session.backgroundTasks, {
					one: "# task in the background",
					other: "# tasks in the background",
				}),
			}),
		session.queuedPrompts > 0 &&
			t({
				message: plural(session.queuedPrompts, {
					one: "# message queued",
					other: "# messages queued",
				}),
			}),
	].filter(Boolean);

	const send = useMutation({
		mutationFn: (message: string) =>
			getHostServiceClientByUrl(hostUrl).terminal.send.mutate({
				terminalId: session.terminalId,
				workspaceId: session.workspaceId,
				text: message,
				submit: true,
			}),
		onSuccess: () => {
			setText("");
			setIsReplying(false);
			toast.success(t({ message: `Sent to ${agentName}` }));
		},
		onError: () => {
			toast.error(t({ message: "The message did not reach the agent" }));
		},
	});

	const handleSubmit = (event: FormEvent) => {
		event.preventDefault();
		const message = text.trim();
		if (message && !send.isPending) send.mutate(message);
	};

	return (
		<li className="rounded-lg bg-muted/30 px-3 py-2.5">
			<div className="flex items-center gap-3">
				<AgentIcon presetId={session.agentId} className="size-5" />
				<div className="min-w-0 flex-1">
					<div className="flex items-center gap-2 text-sm">
						<span className="font-medium">{agentName}</span>
						<span className="min-w-0 truncate text-muted-foreground">
							{projectName
								? `${projectName} / ${workspaceName}`
								: workspaceName}
						</span>
					</div>
					<div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
						{session.status !== "idle" && (
							<StatusIndicator status={session.status} />
						)}
						<span>
							{statusText}, {formatAge(new Date(session.lastEventAt), now)}
						</span>
						{progress.length > 0 && (
							<span className="truncate">({progress.join(", ")})</span>
						)}
					</div>
				</div>
				{!session.isChat && (
					<button
						type="button"
						aria-expanded={isReplying}
						onClick={() => {
							setIsReplying((open) => !open);
							requestAnimationFrame(() => inputRef.current?.focus());
						}}
						className={ACTION_CLASS}
					>
						<HiOutlineChatBubbleLeft aria-hidden className="size-3.5" />
						<Trans>Reply</Trans>
					</button>
				)}
				<button
					type="button"
					onClick={() =>
						void navigateToWorkspace(session.workspaceId, navigate)
					}
					className={ACTION_CLASS}
				>
					<Trans>Open</Trans>
					<HiArrowUpRight aria-hidden className="size-3" />
				</button>
			</div>
			{isReplying && !session.isChat && (
				<form onSubmit={handleSubmit} className="mt-2.5 flex gap-2 pl-8">
					<Input
						ref={inputRef}
						value={text}
						onChange={(event) => setText(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === "Escape") setIsReplying(false);
						}}
						placeholder={t({ message: `Message for ${agentName}` })}
						aria-label={t({ message: `Message for ${agentName}` })}
						disabled={send.isPending}
						className="h-8 text-sm"
					/>
					<Button
						type="submit"
						size="sm"
						disabled={!text.trim() || send.isPending}
					>
						{send.isPending ? <Trans>Sending</Trans> : <Trans>Send</Trans>}
					</Button>
				</form>
			)}
		</li>
	);
}
