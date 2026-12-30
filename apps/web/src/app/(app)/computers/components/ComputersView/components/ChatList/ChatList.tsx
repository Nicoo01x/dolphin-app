import { Button } from "@dolphin/ui/button";
import { Skeleton } from "@dolphin/ui/skeleton";
import { cn } from "@dolphin/ui/utils";
import { Trans, useLingui } from "@lingui/react/macro";
import { Laptop, Plus, SquarePen } from "lucide-react";
import type { ReactNode } from "react";
import type { ChatWithPlace } from "../../../../hooks/useComputerChats";
import type { Computer } from "../../../../hooks/useComputers";
import { groupChats } from "../../../../utils/sessionGroups";
import { ChatRow } from "./components/ChatRow";

export function ChatList({
	chats,
	computer,
	computers,
	failed,
	onAddComputer,
	onNewChat,
	onRetry,
	onSelectChat,
	onSelectComputer,
	selectedChatId,
}: {
	chats: ChatWithPlace[] | null;
	computer: Computer | null;
	computers: Computer[] | null;
	failed: boolean;
	onAddComputer: () => void;
	onNewChat: () => void;
	onRetry: () => void;
	onSelectChat: (sessionId: string) => void;
	onSelectComputer: (computerId: string) => void;
	selectedChatId: string | null;
}) {
	const { t } = useLingui();
	const groups = chats ? groupChats(chats) : null;

	const section = (title: ReactNode, rows: ChatWithPlace[]) =>
		rows.length > 0 && (
			<section>
				<h2 className="px-3 pt-4 pb-1.5 font-medium text-muted-foreground text-xs">
					{title}
				</h2>
				<ul className="flex flex-col gap-0.5">
					{rows.map((chat) => (
						<li key={chat.sessionId}>
							<ChatRow
								chat={chat}
								onSelect={() => onSelectChat(chat.sessionId)}
								selected={chat.sessionId === selectedChatId}
							/>
						</li>
					))}
				</ul>
			</section>
		);

	return (
		<>
			<div className="flex items-center gap-1 px-4 pt-4 pb-2">
				<h1 className="min-w-0 flex-1 font-medium text-lg tracking-tight">
					<Trans>Computers</Trans>
				</h1>
				<Button
					aria-label={t({ message: "Connect another computer" })}
					className="size-11 rounded-full md:size-9"
					onClick={onAddComputer}
					size="icon"
					variant="ghost"
				>
					<Plus className="size-4" />
				</Button>
				<Button
					aria-label={t({ message: "New chat" })}
					className="size-11 rounded-full transition active:scale-[0.96] md:size-9"
					disabled={!computer?.online}
					onClick={onNewChat}
					size="icon"
				>
					<SquarePen className="size-4" />
				</Button>
			</div>

			<ul className="flex shrink-0 flex-col gap-0.5 px-2">
				{computers === null && !failed && (
					<li className="p-1">
						<Skeleton className="h-10 rounded-xl" />
					</li>
				)}
				{computers?.map((entry) => (
					<li key={entry.id}>
						<button
							aria-current={entry.id === computer?.id ? "true" : undefined}
							className={cn(
								"flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50",
								entry.id === computer?.id && computers.length > 1
									? "bg-fill-selected"
									: "hover:bg-fill-hover",
							)}
							onClick={() => onSelectComputer(entry.id)}
							type="button"
						>
							<Laptop
								className={cn(
									"size-4 shrink-0",
									!entry.online && "text-muted-foreground",
								)}
							/>
							<span
								className={cn(
									"min-w-0 flex-1 truncate font-medium",
									!entry.online && "text-muted-foreground",
								)}
							>
								{entry.name}
							</span>
							<span className="shrink-0 text-muted-foreground text-xs">
								{entry.online ? (
									<Trans>Connected</Trans>
								) : (
									<Trans>Offline</Trans>
								)}
							</span>
						</button>
					</li>
				))}
			</ul>

			<div className="min-h-0 flex-1 overflow-y-auto px-2 pb-6">
				{failed ? (
					<div className="flex flex-col items-start gap-3 p-3 text-sm">
						<p className="text-muted-foreground">
							<Trans>Couldn't load your chats.</Trans>
						</p>
						<Button
							className="h-11 rounded-full px-5 md:h-9"
							onClick={onRetry}
							variant="secondary"
						>
							<Trans>Try again</Trans>
						</Button>
					</div>
				) : computer && !computer.online ? (
					<p className="p-3 text-muted-foreground text-sm">
						<Trans>
							This computer is off, asleep or has remote access turned off. Its
							chats come back when it does.
						</Trans>
					</p>
				) : groups === null ? (
					<div className="flex flex-col gap-1 p-1 pt-6">
						{[0, 1, 2, 3].map((row) => (
							<Skeleton className="h-14 rounded-xl" key={row} />
						))}
					</div>
				) : chats?.length === 0 ? (
					<div className="flex flex-col items-start gap-3 p-3 text-sm">
						<p className="text-muted-foreground">
							<Trans>There are no chats on this computer yet.</Trans>
						</p>
						<Button
							className="h-11 rounded-full px-5 md:h-9"
							onClick={onNewChat}
						>
							<Trans>Start one</Trans>
						</Button>
					</div>
				) : (
					<>
						{section(<Trans>Waiting for you</Trans>, groups.waiting)}
						{section(<Trans>Working</Trans>, groups.working)}
						{section(<Trans>Recent</Trans>, groups.resting)}
					</>
				)}
			</div>
		</>
	);
}
