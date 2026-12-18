export interface ChangedFileLike {
	path: string;
	status: string;
	additions: number | null;
	deletions: number | null;
}

/** One path with everything not yet committed, staged or not. */
export interface UncommittedFile {
	path: string;
	status: string;
	additions: number;
	deletions: number;
	/** True when the line counts are unknown (binary or untracked). */
	hasUnknownCounts: boolean;
	isStaged: boolean;
	isUnstaged: boolean;
}

/**
 * Joins the staged and unstaged lists into one row per path, adding up the
 * line counts of both halves. The unstaged status wins when a path is in both,
 * because it describes the file as it is on disk now.
 */
export function mergeUncommitted(
	staged: readonly ChangedFileLike[],
	unstaged: readonly ChangedFileLike[],
): UncommittedFile[] {
	const byPath = new Map<string, UncommittedFile>();
	const add = (file: ChangedFileLike, side: "staged" | "unstaged") => {
		const previous = byPath.get(file.path);
		const hasUnknown = file.additions === null || file.deletions === null;
		byPath.set(file.path, {
			path: file.path,
			status:
				side === "unstaged" ? file.status : (previous?.status ?? file.status),
			additions: (previous?.additions ?? 0) + (file.additions ?? 0),
			deletions: (previous?.deletions ?? 0) + (file.deletions ?? 0),
			hasUnknownCounts: (previous?.hasUnknownCounts ?? false) || hasUnknown,
			isStaged: (previous?.isStaged ?? false) || side === "staged",
			isUnstaged: (previous?.isUnstaged ?? false) || side === "unstaged",
		});
	};
	for (const file of staged) add(file, "staged");
	for (const file of unstaged) add(file, "unstaged");
	return [...byPath.values()].sort((a, b) => a.path.localeCompare(b.path));
}
