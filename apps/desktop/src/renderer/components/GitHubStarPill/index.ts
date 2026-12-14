import type { ComponentProps } from "react";
import type { GitHubStarPill as UpstreamGitHubStarPill } from "./GitHubStarPill";

/** Dolphin: no "Star on GitHub" prompt for the upstream repository. */
export function GitHubStarPill(
	_props: ComponentProps<typeof UpstreamGitHubStarPill>,
) {
	return null;
}
