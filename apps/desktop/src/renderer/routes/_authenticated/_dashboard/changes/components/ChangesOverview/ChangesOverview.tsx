import { Skeleton } from "@dolphin/ui/skeleton";
import { WorkspaceClientProvider } from "@dolphin/workspace-client";
import { plural } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { TbGitCompare } from "react-icons/tb";
import {
	getHostServiceHeaders,
	getHostServiceWsToken,
} from "renderer/lib/host-service-auth";
import { getHostServiceClientByUrl } from "renderer/lib/host-service-client";
import { hostQueryFn } from "renderer/lib/hostQueryFn";
import { PageHeader } from "renderer/routes/_authenticated/_dashboard/components/PageHeader";
import { WorkspaceProjectIcon } from "renderer/routes/_authenticated/_dashboard/workspaces/components/WorkspaceProjectIcon";
import {
	type AccessibleV2Workspace,
	useAccessibleWorkspaces,
} from "renderer/routes/_authenticated/_dashboard/workspaces/hooks/useAccessibleWorkspaces";
import { WHERE_FILTER_THIS_DEVICE } from "renderer/routes/_authenticated/_dashboard/workspaces/stores/workspacesFilterStore";
import { useLocalHostService } from "renderer/routes/_authenticated/providers/LocalHostServiceProvider";
import {
	WorkspaceChanges,
	type WorkspaceChangeTotals,
} from "../WorkspaceChanges";

/** The host caps one batched stats call at this many workspaces. */
const STATS_BATCH = 500;
/** How often the cheap batched check looks for newly changed workspaces. */
const STATS_REFRESH_MS = 10_000;

interface RepoGroup {
	key: string;
	name: string;
	iconUrl: string | null;
	workspaces: AccessibleV2Workspace[];
}

function groupByRepo(workspaces: AccessibleV2Workspace[]): RepoGroup[] {
	const groups = new Map<string, RepoGroup>();
	for (const workspace of workspaces) {
		if (!workspace.projectId) continue;
		const group = groups.get(workspace.projectId) ?? {
			key: workspace.projectId,
			name: workspace.projectName ?? workspace.name,
			iconUrl: workspace.projectIconUrl,
			workspaces: [],
		};
		group.workspaces.push(workspace);
		groups.set(workspace.projectId, group);
	}
	return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** Everything left uncommitted in this device's repositories and worktrees. */
export function ChangesOverview() {
	const { activeHostUrl } = useLocalHostService();

	return (
		<div className="flex h-full min-h-0 min-w-0 flex-1 flex-col">
			<PageHeader
				start={
					<h1 className="text-sm font-medium">
						<Trans>Changes</Trans>
					</h1>
				}
			/>
			<div className="min-h-0 flex-1 overflow-y-auto">
				<div className="mx-auto w-full max-w-4xl px-6 pt-4 pb-10">
					{activeHostUrl ? (
						<WorkspaceClientProvider
							cacheKey="changes-overview"
							key={activeHostUrl}
							hostUrl={activeHostUrl}
							headers={() => getHostServiceHeaders(activeHostUrl)}
							wsToken={() => getHostServiceWsToken(activeHostUrl)}
						>
							<ChangesList />
						</WorkspaceClientProvider>
					) : (
						<p className="py-16 text-center text-sm text-muted-foreground">
							<Trans>
								The local service is starting. Changes show up in a moment.
							</Trans>
						</p>
					)}
				</div>
			</div>
		</div>
	);
}

function ChangesList() {
	const { t } = useLingui();
	const { all, isReady } = useAccessibleWorkspaces({
		whereFilter: WHERE_FILTER_THIS_DEVICE,
		liveState: "cached",
	});
	const workspaces = useMemo(
		() =>
			all.filter(
				(workspace) =>
					workspace.hostType === "local-device" &&
					workspace.archivedAt === null &&
					workspace.type !== "session",
			),
		[all],
	);
	// One batched, low-priority call tells which workspaces have anything at
	// all (it also counts commits against the base branch, so it never misses
	// uncommitted work). Only those mount a live git watch.
	const { activeHostUrl } = useLocalHostService();
	const batchIds = useMemo(
		() => workspaces.slice(0, STATS_BATCH).map((workspace) => workspace.id),
		[workspaces],
	);
	const stats = useQuery({
		queryKey: ["changes", "diff-stats", activeHostUrl, batchIds],
		enabled: isReady && activeHostUrl !== null && batchIds.length > 0,
		refetchInterval: STATS_REFRESH_MS,
		queryFn: hostQueryFn(activeHostUrl, (hostUrl) =>
			getHostServiceClientByUrl(hostUrl).git.getDiffStatsByWorkspaces.query({
				workspaceIds: batchIds,
			}),
		),
	});
	const watched = useMemo(() => {
		// If the batch fails, every workspace watches git as before.
		if (stats.isError) return workspaces;
		if (!stats.data) return [];
		const counts = new Map(
			stats.data.workspaces.map((row) => [row.workspaceId, row.fileCount]),
		);
		// A workspace missing from the answer failed its check: keep it so
		// its own error shows.
		return workspaces.filter(
			(workspace) => (counts.get(workspace.id) ?? 1) > 0,
		);
	}, [stats.data, stats.isError, workspaces]);
	const statsSettled =
		stats.isError || stats.data !== undefined || batchIds.length === 0;
	const groups = useMemo(() => groupByRepo(watched), [watched]);

	const [totals, setTotals] = useState<Record<string, WorkspaceChangeTotals>>(
		{},
	);
	const handleTotals = useCallback(
		(workspaceId: string, next: WorkspaceChangeTotals) => {
			setTotals((previous) => {
				const current = previous[workspaceId];
				if (
					current &&
					current.files === next.files &&
					current.additions === next.additions &&
					current.deletions === next.deletions &&
					current.isSettled === next.isSettled
				) {
					return previous;
				}
				return { ...previous, [workspaceId]: next };
			});
		},
		[],
	);

	const known = watched.map((workspace) => totals[workspace.id]);
	const fileCount = known.reduce((sum, entry) => sum + (entry?.files ?? 0), 0);
	const dirtyCount = known.filter((entry) => (entry?.files ?? 0) > 0).length;
	const isSettled =
		isReady && statsSettled && known.every((entry) => entry?.isSettled);

	const loadingPlaceholder = (
		<div className="space-y-3">
			<Skeleton className="h-5 w-40" />
			<Skeleton className="h-24 w-full rounded-lg" />
		</div>
	);

	if (!isReady) return loadingPlaceholder;

	return (
		<div className="space-y-8">
			{fileCount > 0 && (
				<p className="text-sm text-muted-foreground">
					{t({
						message: plural(fileCount, {
							one: "# file not committed yet",
							other: "# files not committed yet",
						}),
					})}
					{", "}
					{t({
						message: plural(dirtyCount, {
							one: "in # workspace",
							other: "in # workspaces",
						}),
					})}
				</p>
			)}

			{!isSettled && fileCount === 0 && loadingPlaceholder}

			{groups.map((group) => {
				const hasChanges = group.workspaces.some(
					(workspace) => (totals[workspace.id]?.files ?? 0) > 0,
				);
				return (
					<section key={group.key} className="space-y-2">
						{hasChanges && (
							<h2 className="flex items-center gap-2 text-sm font-medium">
								<WorkspaceProjectIcon
									projectName={group.name}
									iconUrl={group.iconUrl}
									size="sm"
								/>
								{group.name}
							</h2>
						)}
						{group.workspaces.map((workspace) => (
							<WorkspaceChanges
								key={workspace.id}
								workspace={workspace}
								onTotals={handleTotals}
							/>
						))}
					</section>
				);
			})}

			{isSettled && fileCount === 0 && (
				<div className="flex flex-col items-center gap-2 py-20 text-center">
					<TbGitCompare aria-hidden className="size-7 text-muted-foreground" />
					<p className="text-sm font-medium">
						<Trans>Everything is committed</Trans>
					</p>
					<p className="max-w-sm text-sm text-muted-foreground text-wrap-pretty">
						<Trans>
							When an agent leaves edits without committing them, they show up
							here grouped by repository.
						</Trans>
					</p>
				</div>
			)}
		</div>
	);
}
