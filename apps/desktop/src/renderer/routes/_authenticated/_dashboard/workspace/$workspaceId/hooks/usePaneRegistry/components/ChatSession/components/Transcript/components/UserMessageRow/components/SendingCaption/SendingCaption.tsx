import { Shimmer } from "@dolphin/ui/ai-elements/shimmer";
import { useLingui } from "@lingui/react/macro";

/** Fades in late, so a send that lands at once never flashes it. */
export function SendingCaption() {
	const { t } = useLingui();
	return (
		<span className="-mt-1 self-end animate-block-fade text-xs [animation-delay:800ms] motion-reduce:animate-none">
			<Shimmer variant="text">{t({ message: "Sending" })}</Shimmer>
		</span>
	);
}
