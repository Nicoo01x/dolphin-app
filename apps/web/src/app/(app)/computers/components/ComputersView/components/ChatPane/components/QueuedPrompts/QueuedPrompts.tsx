import { userMessageText } from "@dolphin/chat/core";
import type { UserMessage } from "@dolphin/chat/protocol";
import { Button } from "@dolphin/ui/button";
import { toast } from "@dolphin/ui/sonner";
import { Trans, useLingui } from "@lingui/react/macro";
import { ListEnd, X } from "lucide-react";

export function QueuedPrompts({
	onRemove,
	onResume,
	prompts,
}: {
	onRemove: (itemId: string) => Promise<void>;
	/** Present only while the queue is paused and can be resumed. */
	onResume: (() => Promise<void>) | undefined;
	prompts: UserMessage[];
}) {
	const { t } = useLingui();
	if (prompts.length === 0) return null;
	return (
		<div className="rounded-3xl bg-muted/60 p-2">
			<div className="flex items-center justify-between gap-2 px-3 text-muted-foreground text-xs">
				<span className="py-1.5">
					{onResume ? (
						<Trans>Next messages, paused</Trans>
					) : (
						<Trans>Next messages</Trans>
					)}
				</span>
				{onResume && (
					<Button
						className="h-11 rounded-full md:h-9 px-4"
						onClick={() =>
							onResume().catch(() =>
								toast.error(t({ message: "Couldn't resume the queue" })),
							)
						}
						variant="secondary"
					>
						<Trans>Resume</Trans>
					</Button>
				)}
			</div>
			<ul>
				{prompts.map((prompt) => (
					<li className="flex items-center gap-3 pl-3 text-sm" key={prompt.id}>
						<ListEnd className="size-4 shrink-0 text-muted-foreground" />
						<span className="min-w-0 flex-1 truncate">
							{userMessageText(prompt, " ")}
						</span>
						<Button
							aria-label={t({ message: "Remove from the queue" })}
							className="size-11 rounded-full md:size-9"
							onClick={() =>
								onRemove(prompt.id).catch(() =>
									toast.error(t({ message: "Couldn't remove that message" })),
								)
							}
							size="icon"
							variant="ghost"
						>
							<X className="size-4" />
						</Button>
					</li>
				))}
			</ul>
		</div>
	);
}
