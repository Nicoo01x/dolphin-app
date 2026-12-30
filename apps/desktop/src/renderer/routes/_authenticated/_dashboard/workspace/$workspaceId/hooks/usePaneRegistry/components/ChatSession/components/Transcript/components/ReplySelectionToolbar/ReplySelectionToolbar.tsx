import { Button } from "@dolphin/ui/button";
import { Popover, PopoverAnchor, PopoverContent } from "@dolphin/ui/popover";
import { Trans, useLingui } from "@lingui/react/macro";
import { type RefObject, useEffect, useMemo } from "react";
import { useCopyToClipboard } from "renderer/hooks/useCopyToClipboard";
import type { ReplySelection } from "../../utils/replySelection";

const ACTION_CLASSNAME = "rounded-full px-2.5 font-normal transition-colors";
const COPIED_MS = 900;
const EDGE_PX = 8;

export function ReplySelectionToolbar({
	ref,
	anchor,
	boundary,
	text,
	onAddToChat,
	onAskAside,
	onCopied,
}: {
	ref: RefObject<HTMLDivElement | null>;
	anchor: ReplySelection["anchor"];
	boundary: HTMLElement;
	text: string;
	onAddToChat: () => void;
	onAskAside?: (() => void) | undefined;
	onCopied: () => void;
}) {
	const { t } = useLingui();
	const { copied, copyToClipboard } = useCopyToClipboard();
	useEffect(() => {
		if (!copied) return;
		const timer = setTimeout(onCopied, COPIED_MS);
		return () => clearTimeout(timer);
	}, [copied, onCopied]);
	const anchorRef = useMemo(() => ({ current: anchor }), [anchor]);

	return (
		<Popover open>
			<PopoverAnchor virtualRef={anchorRef} />
			<PopoverContent
				aria-label={t({ message: "Selection actions" })}
				className="flex w-auto items-center gap-0.5 rounded-full p-1"
				collisionBoundary={boundary}
				collisionPadding={EDGE_PX}
				hideWhenDetached
				onCloseAutoFocus={(event) => event.preventDefault()}
				onMouseDown={(event) => event.preventDefault()}
				onOpenAutoFocus={(event) => event.preventDefault()}
				ref={ref}
				role="toolbar"
				side="top"
				sideOffset={EDGE_PX}
			>
				<Button
					className={ACTION_CLASSNAME}
					onClick={onAddToChat}
					size="xs"
					variant="ghost"
				>
					<Trans>Add to chat</Trans>
				</Button>
				{onAskAside && (
					<Button
						className={ACTION_CLASSNAME}
						onClick={onAskAside}
						size="xs"
						variant="ghost"
					>
						<Trans>Ask on the side</Trans>
					</Button>
				)}
				<Button
					className={ACTION_CLASSNAME}
					onClick={() => {
						copyToClipboard(text).catch((error: unknown) => {
							console.error("[chat] copy failed", error);
						});
					}}
					size="xs"
					variant="ghost"
				>
					{copied ? <Trans>Copied</Trans> : <Trans>Copy</Trans>}
				</Button>
			</PopoverContent>
		</Popover>
	);
}
