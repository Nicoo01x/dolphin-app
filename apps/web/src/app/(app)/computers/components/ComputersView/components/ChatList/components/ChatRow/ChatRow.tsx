import { useFormat } from "@dolphin/i18n/use-format";
import { Spinner } from "@dolphin/ui/spinner";
import { cn } from "@dolphin/ui/utils";
import { Trans } from "@lingui/react/macro";
import type { ChatWithPlace } from "../../../../../../hooks/useComputerChats";
import { chatActivity } from "../../../../../../utils/sessionGroups";
import { AgentLogo } from "../../../AgentLogo";

export function ChatRow({
	chat,
	onSelect,
	selected,
}: {
	chat: ChatWithPlace;
	onSelect: () => void;
	selected: boolean;
}) {
	const { formatCompactRelativeTime } = useFormat();
	const activity = chatActivity(chat);
	const place = [chat.workspace?.projectName, chat.workspace?.name]
		.filter(Boolean)
		.join(" / ");

	return (
		<button
			aria-current={selected ? "true" : undefined}
			className={cn(
				"flex min-h-14 w-full items-center gap-3 rounded-xl px-3 py-2 text-left outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50",
				selected ? "bg-fill-selected" : "hover:bg-fill-hover",
			)}
			onClick={onSelect}
			type="button"
		>
			<AgentLogo harness={chat.harness} />
			<span className="min-w-0 flex-1">
				<span className="block truncate font-medium text-sm">
					{chat.title || <Trans>Untitled chat</Trans>}
				</span>
				{place && (
					<span className="block truncate text-muted-foreground text-xs">
						{place}
					</span>
				)}
			</span>
			{activity === "waiting" ? (
				<span className="shrink-0 rounded-full bg-primary px-2.5 py-1 font-medium text-primary-foreground text-xs">
					<Trans>Answer</Trans>
				</span>
			) : activity === "working" ? (
				<Spinner className="size-4 shrink-0 text-muted-foreground" />
			) : (
				<span className="shrink-0 text-muted-foreground text-xs tabular-nums">
					{formatCompactRelativeTime(chat.updatedAt)}
				</span>
			)}
		</button>
	);
}
