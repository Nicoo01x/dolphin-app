import { useLingui } from "@lingui/react/macro";

/** Stands where the placeholder does, so accepting it moves nothing. */
export function SuggestedPrompt({
	hintId,
	onAccept,
	text,
}: {
	/** Names the text that tells a screen reader what Tab does here. */
	hintId: string;
	onAccept: () => void;
	text: string;
}) {
	const { t } = useLingui();
	return (
		<span className="flex items-start gap-2">
			<span aria-hidden className="line-clamp-2 min-w-0">
				{text}
			</span>
			<button
				aria-label={t`Use the suggestion`}
				className="pointer-events-auto mt-[3px] inline-flex h-4 shrink-0 cursor-pointer items-center rounded bg-foreground/[0.07] px-1.5 text-[10px] text-muted-foreground leading-none transition-colors hover:bg-foreground/[0.12] hover:text-foreground"
				onClick={onAccept}
				onMouseDown={(event) => event.preventDefault()}
				tabIndex={-1}
				type="button"
			>
				Tab
			</button>
			<span className="sr-only" id={hintId}>
				{t`Suggestion: ${text}. Press Tab to use it or Escape to dismiss it.`}
			</span>
		</span>
	);
}
