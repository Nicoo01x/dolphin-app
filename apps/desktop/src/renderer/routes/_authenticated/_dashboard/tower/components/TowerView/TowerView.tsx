import { Skeleton } from "@dolphin/ui/skeleton";
import { Trans, useLingui } from "@lingui/react/macro";
import { useMemo } from "react";
import { TbBroadcast } from "react-icons/tb";
import { PageHeader } from "renderer/routes/_authenticated/_dashboard/components/PageHeader";
import { useAccessibleWorkspaces } from "renderer/routes/_authenticated/_dashboard/workspaces/hooks/useAccessibleWorkspaces";
import { WHERE_FILTER_THIS_DEVICE } from "renderer/routes/_authenticated/_dashboard/workspaces/stores/workspacesFilterStore";
import {
	type TowerSession,
	useTowerSessions,
} from "../../hooks/useTowerSessions";
import {
	TOWER_BUCKETS,
	type TowerBucket,
	towerBucketFor,
} from "../../utils/towerBuckets";
import { TowerSessionRow } from "../TowerSessionRow";

/** Every agent running on this device at a glance, whoever needs you first. */
export function TowerView() {
	const { t } = useLingui();
	const { sessions, hostUrl, isPending, isError, refetch } = useTowerSessions({
		live: true,
	});
	const { all: workspaces } = useAccessibleWorkspaces({
		whereFilter: WHERE_FILTER_THIS_DEVICE,
		liveState: "cached",
	});
	const workspaceById = useMemo(
		() => new Map(workspaces.map((workspace) => [workspace.id, workspace])),
		[workspaces],
	);

	const titles: Record<TowerBucket, string> = {
		"needs-you": t({ message: "Needs you" }),
		working: t({ message: "Working" }),
		finished: t({ message: "Finished" }),
		idle: t({ message: "Idle" }),
	};
	const grouped = TOWER_BUCKETS.map((bucket) => ({
		bucket,
		sessions: sessions.filter(
			(session) => towerBucketFor(session.status) === bucket,
		),
	})).filter((group) => group.sessions.length > 0);

	return (
		<div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
			<PageHeader
				start={
					<h1 className="text-sm font-medium">
						<Trans>Tower</Trans>
					</h1>
				}
			/>
			<div className="min-h-0 flex-1 overflow-y-auto">
				<div className="mx-auto w-full max-w-4xl space-y-8 px-6 pt-4 pb-10">
					{!hostUrl ? (
						<p className="py-16 text-center text-sm text-muted-foreground">
							<Trans>
								The local service is starting. Sessions show up in a moment.
							</Trans>
						</p>
					) : isPending ? (
						<div className="space-y-2">
							<Skeleton className="h-4 w-32" />
							<Skeleton className="h-14 w-full rounded-lg" />
							<Skeleton className="h-14 w-full rounded-lg" />
						</div>
					) : isError ? (
						<div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
							<Trans>Could not read the running sessions.</Trans>
							<button
								type="button"
								onClick={() => void refetch()}
								className="text-foreground underline-offset-2 hover:underline"
							>
								<Trans>Try again</Trans>
							</button>
						</div>
					) : grouped.length === 0 ? (
						<div className="flex flex-col items-center gap-2 py-20 text-center">
							<TbBroadcast
								aria-hidden
								className="size-7 text-muted-foreground"
							/>
							<p className="text-sm font-medium">
								<Trans>No agents running</Trans>
							</p>
							<p className="max-w-sm text-sm text-muted-foreground text-wrap-pretty">
								<Trans>
									Start an agent in any workspace and it shows up here, with the
									ones waiting for you on top.
								</Trans>
							</p>
						</div>
					) : (
						grouped.map((group) => (
							<section key={group.bucket} className="space-y-2">
								<h2 className="text-sm font-medium">
									{titles[group.bucket]}{" "}
									<span className="font-normal text-muted-foreground tabular-nums">
										{group.sessions.length}
									</span>
								</h2>
								<ul className="space-y-1.5">
									{group.sessions.map((session: TowerSession) => {
										const workspace = workspaceById.get(session.workspaceId);
										return (
											<TowerSessionRow
												key={session.terminalId}
												session={session}
												hostUrl={hostUrl}
												workspaceName={
													workspace?.name ?? t({ message: "Unknown workspace" })
												}
												projectName={workspace?.projectName ?? null}
											/>
										);
									})}
								</ul>
							</section>
						))
					)}
				</div>
			</div>
		</div>
	);
}
