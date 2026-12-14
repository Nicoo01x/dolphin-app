import { formatPercent } from "@dolphin/i18n/format";
import { cn } from "@dolphin/ui/utils";
import { useLingui } from "@lingui/react/macro";
import { useAccountUsage } from "../../hooks/useAccountUsage";

export function UsageWarningDot({
	workspaceId,
	terminalId,
}: {
	workspaceId: string;
	terminalId: string;
}) {
	const { t } = useLingui();
	const { state, tightest } = useAccountUsage(workspaceId, terminalId);
	if (state !== "ready" || !tightest || tightest.usedPercent < 70) return null;
	const percent = formatPercent(tightest.usedPercent / 100);
	const label = t({ message: `Account usage: ${percent} used` });
	return (
		<span
			role="img"
			aria-label={label}
			title={label}
			className={cn(
				"size-1.5 shrink-0 rounded-full",
				tightest.usedPercent >= 90 ? "bg-red-500" : "bg-amber-500",
			)}
		/>
	);
}
