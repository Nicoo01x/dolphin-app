"use client";

import { Skeleton } from "@dolphin/ui/skeleton";
import { Trans } from "@lingui/react/macro";
import { useQuery } from "@tanstack/react-query";
import { TRPCClientError } from "@trpc/client";
import { useTRPC } from "@/trpc/react";
import { RecentUsers } from "./components/RecentUsers";
import { StatTile } from "./components/StatTile";
import { TokenRanking } from "./components/TokenRanking";

function isForbidden(error: unknown): boolean {
	return (
		error instanceof TRPCClientError &&
		(error.data?.code === "FORBIDDEN" || error.data?.code === "UNAUTHORIZED")
	);
}

export default function AdminPage() {
	const trpc = useTRPC();
	const overview = useQuery({
		...trpc.admin.overview.queryOptions(),
		retry: (failures, error) => !isForbidden(error) && failures < 2,
	});

	if (overview.isError) {
		return (
			<p className="text-sm text-muted-foreground">
				{isForbidden(overview.error) ? (
					<Trans>This page is only for Dolphin admins.</Trans>
				) : (
					<Trans>Couldn't load the admin panel. Reload to try again.</Trans>
				)}
			</p>
		);
	}

	const data = overview.data;
	return (
		<div className="space-y-10">
			<header>
				<h1 className="text-2xl font-semibold tracking-tight">
					<Trans>Admin</Trans>
				</h1>
				<p className="mt-1 text-sm text-muted-foreground">
					<Trans>Who uses Dolphin and how many tokens they spend.</Trans>
				</p>
			</header>

			<section className="grid grid-cols-2 gap-2 rounded-2xl bg-muted/40 p-2 md:grid-cols-4">
				<StatTile
					label={<Trans>People</Trans>}
					value={data?.users.total}
				/>
				<StatTile
					label={<Trans>New this week</Trans>}
					value={data?.users.newThisWeek}
				/>
				<StatTile
					label={<Trans>Without an account</Trans>}
					value={data?.users.guests}
				/>
				<StatTile
					label={<Trans>In the ranking</Trans>}
					value={data?.ranking.length}
				/>
			</section>

			<section className="space-y-3">
				<div>
					<h2 className="text-base font-semibold">
						<Trans>Token ranking</Trans>
					</h2>
					<p className="text-sm text-muted-foreground">
						<Trans>
							People who share their usage from Settings → Usage in the app.
						</Trans>
					</p>
				</div>
				{data ? (
					<TokenRanking rows={data.ranking} />
				) : (
					<Skeleton className="h-64 rounded-2xl" />
				)}
			</section>

			<section className="space-y-3">
				<h2 className="text-base font-semibold">
					<Trans>Latest sign-ups</Trans>
				</h2>
				{data ? (
					<RecentUsers users={data.recentUsers} />
				) : (
					<Skeleton className="h-40 rounded-2xl" />
				)}
			</section>
		</div>
	);
}
