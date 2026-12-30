import { userMessageText } from "@dolphin/chat/core";
import { type Item, isKnownItem } from "@dolphin/chat/protocol";
import { ChatMarkdown } from "@dolphin/chat-ui/ChatMarkdown";
import { cn } from "@dolphin/ui/utils";
import { Trans } from "@lingui/react/macro";
import {
	ChevronRight,
	Circle,
	CircleCheck,
	CircleDot,
	Paperclip,
} from "lucide-react";
import { ImageLink } from "./components/ImageLink";

const MARKDOWN = { img: ImageLink };

const PLAN_ICONS = {
	pending: Circle,
	in_progress: CircleDot,
	completed: CircleCheck,
} as const;

export function MessageItem({ item }: { item: Item }) {
	if (!isKnownItem(item)) return null;

	switch (item.kind) {
		case "user_message": {
			if (item.queued || item.discarded) return null;
			const text = userMessageText(item);
			const files = item.content.filter((part) => part.type === "attachment");
			if (!text && files.length === 0) return null;
			return (
				<div className="flex max-w-[85%] flex-col items-end gap-1.5 self-end">
					{files.map((file, index) => (
						<span
							className="flex max-w-full items-center gap-2 rounded-2xl bg-muted px-3 py-2 text-sm"
							// Two files can share a name, and the list never reorders.
							key={`${file.name}:${index}`}
						>
							<Paperclip className="size-4 shrink-0 text-muted-foreground" />
							<span className="min-w-0 truncate">{file.name}</span>
						</span>
					))}
					{text && (
						<p className="max-w-full whitespace-pre-wrap break-words rounded-3xl bg-muted px-4 py-2.5">
							{text}
						</p>
					)}
				</div>
			);
		}
		case "agent_message":
			return item.text ? (
				<ChatMarkdown
					className="min-w-0"
					complete={item.completedAtMs !== undefined}
					components={MARKDOWN}
				>
					{item.text}
				</ChatMarkdown>
			) : null;
		case "reasoning":
			return item.text || item.summary ? (
				<details className="group text-muted-foreground text-sm">
					<summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 md:min-h-8 [&::-webkit-details-marker]:hidden">
						<ChevronRight className="size-4 transition-transform group-open:rotate-90 motion-reduce:transition-none" />
						<Trans>Thinking</Trans>
					</summary>
					<div className="pl-6">
						<ChatMarkdown complete components={MARKDOWN}>
							{item.text || item.summary || ""}
						</ChatMarkdown>
					</div>
				</details>
			) : null;
		case "plan":
			return (
				<ul className="flex flex-col gap-2 rounded-3xl bg-muted/60 p-4 text-sm">
					{item.entries.map((entry, index) => {
						const Icon = PLAN_ICONS[entry.status];
						return (
							<li className="flex gap-2.5" key={`${index}:${entry.text}`}>
								<Icon
									className={cn(
										"mt-0.5 size-4 shrink-0",
										entry.status !== "in_progress" && "text-muted-foreground",
									)}
								/>
								<span
									className={cn(
										"min-w-0 break-words",
										entry.status === "completed" && "text-muted-foreground",
										entry.status === "in_progress" && "font-medium",
									)}
								>
									{entry.text}
								</span>
							</li>
						);
					})}
				</ul>
			);
		case "notice":
			return item.text ? (
				<p
					className={cn(
						"break-words text-center text-xs",
						item.noticeKind === "error"
							? "text-destructive"
							: "text-muted-foreground",
					)}
				>
					{item.text}
				</p>
			) : null;
		default:
			return null;
	}
}
