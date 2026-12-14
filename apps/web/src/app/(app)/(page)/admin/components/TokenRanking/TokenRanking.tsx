import { formatCompactNumber, formatRelativeTime } from "@dolphin/i18n/format";
import type { RouterOutputs } from "@dolphin/trpc";
import { Avatar } from "@dolphin/ui/atoms/Avatar";
import { Trans } from "@lingui/react/macro";

type RankingRow = RouterOutputs["admin"]["overview"]["ranking"][number];

export function TokenRanking({ rows }: { rows: RankingRow[] }) {
	if (rows.length === 0) {
		return (
			<p className="rounded-2xl bg-muted/40 px-4 py-6 text-sm text-muted-foreground">
				<Trans>Nobody shares their usage yet.</Trans>
			</p>
		);
	}
	const top = Math.max(...rows.map((row) => row.tokens), 1);
	return (
		<ol className="space-y-1 rounded-2xl bg-muted/40 p-2">
			{rows.map((row, index) => (
				<li
					className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl bg-background px-3 py-2.5"
					key={row.userId}
				>
					<span className="text-center text-sm font-semibold tabular-nums text-muted-foreground">
						{index + 1}
					</span>
					<div className="min-w-0 space-y-1.5">
						<div className="flex min-w-0 items-center gap-2">
							<Avatar fullName={row.name} image={row.image} size="xs" />
							<span className="truncate text-sm font-medium">{row.name}</span>
							<span className="truncate text-xs text-muted-foreground">
								@{row.handle}
							</span>
						</div>
						<div className="h-1.5 rounded-full bg-muted">
							<div
								className="h-full rounded-full bg-foreground/70"
								style={{ width: `${Math.max((row.tokens / top) * 100, 2)}%` }}
							/>
						</div>
					</div>
					<div className="text-right">
						<div className="text-sm font-semibold tabular-nums">
							{formatCompactNumber(row.tokens)}
						</div>
						<div className="text-xs text-muted-foreground tabular-nums">
							<Trans>{formatCompactNumber(row.tokensThisWeek)} this week</Trans>
						</div>
						{row.lastPublishedAt && (
							<div className="text-[11px] text-muted-foreground">
								{formatRelativeTime(new Date(row.lastPublishedAt))}
							</div>
						)}
					</div>
				</li>
			))}
		</ol>
	);
}
