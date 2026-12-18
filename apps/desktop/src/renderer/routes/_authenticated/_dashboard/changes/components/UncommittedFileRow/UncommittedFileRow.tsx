import { Skeleton } from "@dolphin/ui/skeleton";
import { cn } from "@dolphin/ui/utils";
import { workspaceTrpc } from "@dolphin/workspace-client";
import { Trans } from "@lingui/react/macro";
import { useState } from "react";
import { HiChevronRight } from "react-icons/hi2";
import { StatusIndicator } from "renderer/routes/_authenticated/_dashboard/components/StatusIndicator";
import { LightDiffViewer } from "renderer/screens/main/components/WorkspaceView/ChangesContent/components/LightDiffViewer";
import { detectLanguage } from "shared/detect-language";
import type { UncommittedFile } from "../../utils/mergeUncommitted";

interface UncommittedFileRowProps {
	workspaceId: string;
	file: UncommittedFile;
}

function splitPath(path: string): { dir: string; name: string } {
	const slash = path.lastIndexOf("/");
	return slash === -1
		? { dir: "", name: path }
		: { dir: path.slice(0, slash + 1), name: path.slice(slash + 1) };
}

/** A changed file; its diff loads only the first time the row is opened. */
export function UncommittedFileRow({
	workspaceId,
	file,
}: UncommittedFileRowProps) {
	const [isOpen, setIsOpen] = useState(false);
	const { dir, name } = splitPath(file.path);
	const sides = [
		...(file.isStaged ? (["staged"] as const) : []),
		...(file.isUnstaged ? (["unstaged"] as const) : []),
	];

	return (
		<li>
			<button
				type="button"
				aria-expanded={isOpen}
				onClick={() => setIsOpen((open) => !open)}
				className="group flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-foreground/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			>
				<HiChevronRight
					aria-hidden
					className={cn(
						"size-3 shrink-0 text-muted-foreground transition-transform duration-150",
						isOpen && "rotate-90",
					)}
				/>
				<StatusIndicator status={file.status} />
				<span className="min-w-0 flex-1 truncate font-mono text-xs">
					<span className="text-muted-foreground">{dir}</span>
					<span className="text-foreground">{name}</span>
				</span>
				<span className="shrink-0 font-mono text-xs tabular-nums">
					{file.additions > 0 && (
						<span className="text-green-700 dark:text-green-400">
							+{file.additions}
						</span>
					)}
					{file.deletions > 0 && (
						<span className="ml-1.5 text-red-700 dark:text-red-500">
							−{file.deletions}
						</span>
					)}
					{file.additions === 0 &&
						file.deletions === 0 &&
						file.hasUnknownCounts && (
							<span className="text-muted-foreground">
								<Trans>new</Trans>
							</span>
						)}
				</span>
			</button>
			{isOpen && (
				<div className="mt-1 mb-2 ml-5 space-y-3">
					{sides.map((side) => (
						<FileDiff
							key={side}
							workspaceId={workspaceId}
							path={file.path}
							category={side}
							showLabel={sides.length > 1}
						/>
					))}
				</div>
			)}
		</li>
	);
}

function FileDiff({
	workspaceId,
	path,
	category,
	showLabel,
}: {
	workspaceId: string;
	path: string;
	category: "staged" | "unstaged";
	showLabel: boolean;
}) {
	const diff = workspaceTrpc.git.getDiff.useQuery(
		{ workspaceId, path, category },
		{ staleTime: 5_000 },
	);

	return (
		<div className="overflow-hidden rounded-md bg-background">
			{showLabel && (
				<div className="px-3 pt-2 text-xs text-muted-foreground">
					{category === "staged" ? (
						<Trans>Staged</Trans>
					) : (
						<Trans>Not staged</Trans>
					)}
				</div>
			)}
			{diff.isPending ? (
				<div className="space-y-1.5 p-3">
					<Skeleton className="h-3 w-2/3" />
					<Skeleton className="h-3 w-1/2" />
					<Skeleton className="h-3 w-3/5" />
				</div>
			) : diff.isError ? (
				<div className="flex items-center gap-2 p-3 text-xs text-muted-foreground">
					<Trans>Could not load this diff.</Trans>
					<button
						type="button"
						onClick={() => void diff.refetch()}
						className="text-foreground underline-offset-2 hover:underline"
					>
						<Trans>Try again</Trans>
					</button>
				</div>
			) : (
				<LightDiffViewer
					contents={{
						original: diff.data.oldFile.contents,
						modified: diff.data.newFile.contents,
						language: detectLanguage(path),
					}}
					viewMode="inline"
					hideUnchangedRegions
					filePath={path}
				/>
			)}
		</div>
	);
}
