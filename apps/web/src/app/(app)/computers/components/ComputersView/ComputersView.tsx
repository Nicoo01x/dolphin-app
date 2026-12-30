"use client";

import { Button } from "@dolphin/ui/button";
import { cn } from "@dolphin/ui/utils";
import { Trans } from "@lingui/react/macro";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useComputerChats } from "../../hooks/useComputerChats";
import { useComputers } from "../../hooks/useComputers";
import { ChatList } from "./components/ChatList";
import { ChatPane } from "./components/ChatPane";
import { ConnectComputer } from "./components/ConnectComputer";
import { NewChat } from "./components/NewChat";

const NEW_CHAT = "new";

/** Two panes on a desktop, one at a time on a phone. The address keeps what is open. */
export function ComputersView({
	organizationId,
}: {
	organizationId: string | null;
}) {
	const router = useRouter();
	const params = useSearchParams();
	const { computers, failed, retry } = useComputers(organizationId);
	/** The computers already online when adding one started, null when not adding. */
	const [adding, setAdding] = useState<string[] | null>(null);

	const wanted = params.get("computer");
	const chatId = params.get("chat");
	const computer =
		(wanted
			? computers?.find((entry) => entry.id === wanted)
			: computers?.[0]) ?? null;
	// Never fall back to another computer: the next message would start work on it.
	const elsewhere = Boolean(wanted && computers?.length && !computer);
	const list = useComputerChats(computer);
	const chat = list.chats?.find((entry) => entry.sessionId === chatId) ?? null;

	const open = useCallback(
		(computerId: string, nextChat: string | null) => {
			const query = new URLSearchParams({ computer: computerId });
			if (nextChat) query.set("chat", nextChat);
			router.push(`/computers?${query}`, { scroll: false });
		},
		[router],
	);

	const arrived = adding
		? computers?.find((entry) => entry.online && !adding.includes(entry.id))?.id
		: undefined;
	useEffect(() => {
		if (!arrived) return;
		setAdding(null);
		open(arrived, null);
	}, [arrived, open]);

	if (computers?.length === 0 || adding) {
		return (
			<ConnectComputer
				onBack={computers?.length ? () => setAdding(null) : undefined}
			/>
		);
	}

	const showsPane = elsewhere || (chatId !== null && computer !== null);
	return (
		<div className="flex min-h-0 flex-1">
			<div
				className={cn(
					"min-h-0 w-full shrink-0 flex-col bg-muted/50 md:flex md:w-80",
					showsPane ? "hidden" : "flex",
				)}
			>
				<ChatList
					chats={list.chats}
					computer={computer}
					computers={computers}
					failed={failed || list.failed}
					onAddComputer={() =>
						setAdding(
							(computers ?? [])
								.filter((entry) => entry.online)
								.map((entry) => entry.id),
						)
					}
					onNewChat={() => computer && open(computer.id, NEW_CHAT)}
					onRetry={() => {
						retry();
						list.retry();
					}}
					onSelectChat={(id) => computer && open(computer.id, id)}
					onSelectComputer={(id) => open(id, null)}
					selectedChatId={chatId}
				/>
			</div>
			<div
				className={cn(
					"min-h-0 min-w-0 flex-1 flex-col md:flex",
					showsPane ? "flex" : "hidden",
				)}
			>
				{elsewhere ? (
					<div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center text-sm">
						<p className="max-w-[44ch] text-muted-foreground">
							<Trans>
								That computer is not in the organization you have open. Switch
								organization to see it.
							</Trans>
						</p>
						<Button
							className="h-11 rounded-full px-5"
							onClick={() => router.push("/computers", { scroll: false })}
							variant="secondary"
						>
							<Trans>See your computers</Trans>
						</Button>
					</div>
				) : computer && chatId === NEW_CHAT ? (
					<NewChat
						computer={computer}
						key={computer.id}
						onBack={() => open(computer.id, null)}
						onCreated={(id) => open(computer.id, id)}
						workspaces={list.workspaces}
					/>
				) : computer && chatId ? (
					<ChatPane
						chat={chat}
						computer={computer}
						key={`${computer.id}:${chatId}`}
						listLoaded={list.chats !== null}
						onBack={() => open(computer.id, null)}
						onMoved={(id) => open(computer.id, id)}
						sessionId={chatId}
					/>
				) : (
					<div className="flex flex-1 items-center justify-center p-8 text-muted-foreground text-sm">
						{chatId === null && <Trans>Choose a chat to follow it here.</Trans>}
					</div>
				)}
			</div>
		</div>
	);
}
