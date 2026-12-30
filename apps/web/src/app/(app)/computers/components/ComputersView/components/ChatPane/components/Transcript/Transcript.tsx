"use client";

import type { OutboxEntry, TurnGroup } from "@dolphin/chat/core";
import { userMessageText } from "@dolphin/chat/core";
import type { ApprovalRequest, Decision, Item } from "@dolphin/chat/protocol";
import { MessageScroller } from "@dolphin/chat-ui/MessageScroller";
import { ScrollToBottomButton } from "@dolphin/chat-ui/ScrollToBottomButton";
import { Button } from "@dolphin/ui/button";
import { Spinner } from "@dolphin/ui/spinner";
import { cn } from "@dolphin/ui/utils";
import { Trans, useLingui } from "@lingui/react/macro";
import { useState } from "react";
import { ApprovalCard } from "../ApprovalCard";
import { MessageItem } from "./components/MessageItem";
import { ToolSteps } from "./components/ToolSteps";

export function Transcript({
	groups,
	hasOlder,
	onDiscard,
	onLoadOlder,
	onRequestBodies,
	onRespond,
	onRetry,
	outbox,
	sessionId,
	working,
}: {
	groups: TurnGroup[];
	hasOlder: boolean;
	onDiscard: (clientId: string) => void;
	onLoadOlder: () => Promise<boolean>;
	onRequestBodies: (itemIds: readonly string[]) => void;
	onRespond: (approvalId: string, decision: Decision) => Promise<boolean>;
	onRetry: (clientId: string) => void;
	outbox: OutboxEntry[];
	sessionId: string;
	working: boolean;
}) {
	const { t } = useLingui();
	const [loadingOlder, setLoadingOlder] = useState(false);

	const loadOlder = () => {
		setLoadingOlder(true);
		void onLoadOlder().finally(() => setLoadingOlder(false));
	};

	const renderItem = (item: Item) => {
		if (item.kind === "approval_request") {
			return (
				<ApprovalCard
					item={item as ApprovalRequest}
					key={item.id}
					onRespond={onRespond}
					sessionId={sessionId}
				/>
			);
		}
		return <MessageItem item={item} key={item.id} />;
	};

	return (
		<MessageScroller.Provider autoScroll defaultScrollPosition="end">
			<MessageScroller.Root className="relative flex min-h-0 min-w-0 flex-1 flex-col">
				<MessageScroller.Viewport
					aria-label={t({ message: "Messages" })}
					className="min-h-0 flex-1 overflow-y-auto outline-none"
				>
					<MessageScroller.Content className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 pt-3 pb-8 text-[15px] leading-relaxed md:px-6 md:text-sm">
						{hasOlder && (
							<Button
								className="h-11 self-center rounded-full px-5"
								disabled={loadingOlder}
								onClick={loadOlder}
								variant="ghost"
							>
								{loadingOlder && <Spinner className="size-4" />}
								<Trans>See earlier messages</Trans>
							</Button>
						)}
						{groups.length === 0 && outbox.length === 0 && (
							<p className="py-16 text-center text-muted-foreground">
								<Trans>Nothing here yet. Write the first message.</Trans>
							</p>
						)}
						{groups.map((group) => (
							<div className="flex min-w-0 flex-col gap-4" key={group.turnId}>
								{group.entries.map((entry) =>
									entry.kind === "tool_run" ? (
										<ToolSteps
											items={entry.items}
											key={`run:${entry.items[0]?.id}`}
											onRequestBodies={onRequestBodies}
										/>
									) : entry.kind === "user_stop" ? (
										<p
											className="text-center text-muted-foreground text-xs"
											key={entry.item.id}
										>
											<Trans>You stopped the agent</Trans>
										</p>
									) : entry.item.kind === "tool_call" ? (
										<ToolSteps
											items={[entry.item as never]}
											key={entry.item.id}
											onRequestBodies={onRequestBodies}
										/>
									) : (
										renderItem(entry.item)
									),
								)}
								{group.turn?.error && (
									<p
										className="rounded-2xl bg-muted px-4 py-3 text-destructive text-sm"
										role="alert"
									>
										{group.turn.error.message}
									</p>
								)}
							</div>
						))}
						{outbox.map((entry) => (
							<div
								className="flex max-w-[85%] flex-col items-end gap-1 self-end"
								key={entry.clientId}
							>
								<p
									className={cn(
										"whitespace-pre-wrap break-words rounded-3xl bg-muted px-4 py-2.5",
										entry.state !== "failed" && "opacity-60",
									)}
								>
									{userMessageText(entry)}
								</p>
								{entry.state === "failed" && (
									<div className="flex items-center gap-1 text-xs">
										<span className="text-destructive">
											<Trans>Not sent</Trans>
										</span>
										<Button
											className="h-11 rounded-full md:h-9"
											onClick={() => onRetry(entry.clientId)}
											variant="ghost"
										>
											<Trans>Try again</Trans>
										</Button>
										<Button
											className="h-11 rounded-full md:h-9"
											onClick={() => onDiscard(entry.clientId)}
											variant="ghost"
										>
											<Trans>Discard</Trans>
										</Button>
									</div>
								)}
							</div>
						))}
						{working && (
							<p
								aria-live="polite"
								className="flex items-center gap-2.5 text-muted-foreground text-sm"
							>
								<Spinner className="size-4" />
								<Trans>Working</Trans>
							</p>
						)}
					</MessageScroller.Content>
				</MessageScroller.Viewport>
				<div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
					<ScrollToBottomButton className="size-11 md:size-9" />
				</div>
			</MessageScroller.Root>
		</MessageScroller.Provider>
	);
}
