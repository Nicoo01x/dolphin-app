import { plural } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import { HiArrowUpRight } from "react-icons/hi2";
import { useGitStatus } from "renderer/hooks/host-service/useGitStatus";
import { navigateToWorkspace } from "renderer/routes/_authenticated/_dashboard/utils/workspace-navigation";
import type { AccessibleV2Workspace } from "renderer/routes/_authenticated/_dashboard/workspaces/hooks/useAccessibleWorkspaces";
import { mergeUncommitted } from "../../utils/mergeUncommitted";
import { UncommittedFileRow } from "../UncommittedFileRow";

export interface WorkspaceChangeTotals {
	files: number;
	additions: number;
	deletions: number;
	/** False until the host answered once, so "nothing left" is not shown early. */
	isSettled: boolean;
}

interface WorkspaceChangesProps {
	workspace: AccessibleV2Workspace;
	onTotals: (workspaceId: string, totals: WorkspaceChangeTotals) => void;
}

/** What one workspace has not committed yet; renders nothing once it is clean. */
export function WorkspaceChanges({
	workspace,
	onTotals,
}: WorkspaceChangesProps) {
	const { t } = useLingui();
	const navigate = useNavigate();
	const status = useGitStatus(workspace.id);
	const files = useMemo(
		() =>
			status.data
				? mergeUncommitted(status.data.staged, status.data.unstaged)
				: [],
		[status.data],
	);
	const additions = files.reduce((sum, file) => sum + file.additions, 0);
	const deletions = files.reduce((sum, file) => sum + file.deletions, 0);
	const isSettled = status.isSuccess || status.isError;

	useEffect(() => {
		onTotals(workspace.id, {
			files: files.length,
			additions,
			deletions,
			isSettled,
		});
	}, [onTotals, workspace.id, files.length, additions, deletions, isSettled]);

	// The list shows one shared placeholder while statuses load, so a clean
	// workspace never flashes a card that then disappears.
	if (status.isPending) return null;
	if (status.isError) {
		return (
			<div className="flex items-center gap-3 rounded-lg bg-muted/30 px-4 py-3 text-sm">
				<span className="min-w-0 flex-1 truncate">{workspace.name}</span>
				<span className="text-muted-foreground">
					<Trans>Could not read its changes.</Trans>
				</span>
				<button
					type="button"
					onClick={() => void status.refetch()}
					className="text-foreground underline-offset-2 hover:underline"
				>
					<Trans>Try again</Trans>
				</button>
			</div>
		);
	}
	if (files.length === 0) return null;

	const branch = status.data?.currentBranch.name || workspace.branch;

	return (
		<section
			aria-label={workspace.name}
			className="rounded-lg bg-muted/30 px-2 py-2"
		>
			<header className="flex items-center gap-3 px-2 pb-1.5">
				<div className="min-w-0 flex-1">
					<div className="truncate text-sm font-medium">{workspace.name}</div>
					<div className="truncate font-mono text-xs text-muted-foreground">
						{branch}
					</div>
				</div>
				<span className="shrink-0 text-xs text-muted-foreground tabular-nums">
					{t({
						message: plural(files.length, {
							one: "# file",
							other: "# files",
						}),
					})}
				</span>
				<button
					type="button"
					onClick={() => void navigateToWorkspace(workspace.id, navigate)}
					className="flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					<Trans>Open</Trans>
					<HiArrowUpRight aria-hidden className="size-3" />
				</button>
			</header>
			<ul className="space-y-0.5">
				{files.map((file) => (
					<UncommittedFileRow
						key={file.path}
						workspaceId={workspace.id}
						file={file}
					/>
				))}
			</ul>
		</section>
	);
}
