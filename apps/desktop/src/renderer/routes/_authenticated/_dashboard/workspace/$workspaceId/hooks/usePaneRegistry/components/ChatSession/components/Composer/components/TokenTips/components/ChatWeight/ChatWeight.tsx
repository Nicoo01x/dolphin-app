import type { SessionUsage } from "@dolphin/chat/protocol";
import { Trans } from "@lingui/react/macro";
import { contextWindow } from "../../../../utils/contextWindow";

/** How much the chat takes up of what the model can read at once. */
export function ChatWeight({ usage }: { usage: SessionUsage }) {
	const { used, size, usedPercent } = contextWindow(usage);
	return (
		<div>
			<p className="flex items-baseline justify-between gap-3">
				<span className="font-semibold text-2xl tabular-nums leading-8">
					<Trans>{used} tokens</Trans>
				</span>
				<span className="text-muted-foreground text-xs tabular-nums">
					<Trans>of {size}</Trans>
				</span>
			</p>
			<div
				aria-hidden
				className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/[0.08]"
			>
				<div
					className="h-full rounded-full bg-foreground"
					style={{ width: `${usedPercent}%` }}
				/>
			</div>
		</div>
	);
}
