import type { MergeMethod } from "@dolphin/shared/pull-request-merge-methods";
import { useLingui } from "@lingui/react/macro";

export function useMergeMethodLabels(): Record<MergeMethod, string> {
	const { t } = useLingui();
	return {
		squash: t({ message: "Squash and merge" }),
		merge: t({ message: "Merge commit" }),
		rebase: t({ message: "Rebase and merge" }),
	};
}
