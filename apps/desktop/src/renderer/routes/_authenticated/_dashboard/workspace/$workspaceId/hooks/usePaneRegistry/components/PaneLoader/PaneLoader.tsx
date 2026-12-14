import { WaveSpinner } from "@dolphin/ui/atoms/WaveSpinner";
import { cn } from "@dolphin/ui/utils";
import type { MessageDescriptor } from "@lingui/core";
import { useLingui } from "@lingui/react/macro";

export function PaneLoader({
	message,
	className,
}: {
	message: MessageDescriptor;
	className?: string;
}) {
	const { i18n } = useLingui();
	return (
		<output
			className={cn(
				"flex h-full w-full items-center justify-center gap-2 p-4 text-muted-foreground text-sm",
				className,
			)}
		>
			<WaveSpinner className="text-amber-500" />
			{i18n._(message)}
		</output>
	);
}
