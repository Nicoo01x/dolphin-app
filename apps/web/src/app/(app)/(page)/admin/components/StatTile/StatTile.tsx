import { formatNumber } from "@dolphin/i18n/format";
import { Skeleton } from "@dolphin/ui/skeleton";
import type { ReactNode } from "react";

export function StatTile({
	label,
	value,
}: {
	label: ReactNode;
	value: number | undefined;
}) {
	return (
		<div className="rounded-xl bg-background px-4 py-3">
			<div className="text-xs text-muted-foreground">{label}</div>
			{value === undefined ? (
				<Skeleton className="mt-2 h-7 w-12" />
			) : (
				<div className="mt-1 text-2xl font-semibold tabular-nums">
					{formatNumber(value)}
				</div>
			)}
		</div>
	);
}
