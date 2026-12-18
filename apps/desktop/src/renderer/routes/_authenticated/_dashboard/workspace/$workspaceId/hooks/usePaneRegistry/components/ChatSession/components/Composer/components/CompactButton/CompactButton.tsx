import { Tooltip, TooltipContent, TooltipTrigger } from "@dolphin/ui/tooltip";
import { Trans, useLingui } from "@lingui/react/macro";
import { HiOutlineArrowsPointingIn } from "react-icons/hi2";

interface CompactButtonProps {
	onCompact: () => void;
	/** The agent is working, so it can't compact now. */
	disabled: boolean;
	iconOnly: boolean;
}

export function CompactButton({
	onCompact,
	disabled,
	iconOnly,
}: CompactButtonProps) {
	const { t } = useLingui();
	return (
		<Tooltip>
			<TooltipTrigger asChild>
				<button
					type="button"
					aria-label={t({ message: "Compact the conversation" })}
					// Not `disabled`: the tooltip must still say why.
					aria-disabled={disabled}
					onClick={() => {
						if (!disabled) onCompact();
					}}
					className="flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-1.5 text-muted-foreground text-xs outline-none transition-[background-color,color,scale] hover:bg-foreground/[0.07] hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring active:scale-[0.96] aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:hover:bg-transparent aria-disabled:active:scale-100"
				>
					<HiOutlineArrowsPointingIn aria-hidden className="size-4" />
					{!iconOnly && (
						<span className="whitespace-nowrap pr-0.5">
							<Trans>Compact</Trans>
						</span>
					)}
				</button>
			</TooltipTrigger>
			<TooltipContent side="top">
				{disabled ? (
					<Trans>Available when the agent is idle.</Trans>
				) : (
					<Trans>Summarizes the chat to free up context.</Trans>
				)}
			</TooltipContent>
		</Tooltip>
	);
}
