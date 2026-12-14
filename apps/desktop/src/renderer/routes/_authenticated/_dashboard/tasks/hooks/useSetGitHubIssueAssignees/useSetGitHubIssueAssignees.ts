import { toast } from "@dolphin/ui/sonner";
import { useLingui } from "@lingui/react/macro";
import {
	type QueryKey,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { getHostServiceClientByUrl } from "renderer/lib/host-service-client";
import { withIssueAssignees } from "../../utils/githubIssueAssignees";

const ISSUE_LIST_KEY = ["tasks", "searchGitHubIssues"] as const;

interface IssueTarget {
	hostUrl: string;
	projectId: string;
	issueNumber: number;
}

type IssuesPageData = Parameters<typeof withIssueAssignees>[0];
type IssueDetailData = { assignees?: string[] } | null | undefined;

function isForbidden(error: unknown): boolean {
	if (typeof error !== "object" || error === null) return false;
	const data = (error as { data?: { code?: unknown } }).data;
	return data?.code === "FORBIDDEN";
}

export function useSetGitHubIssueAssignees({
	hostUrl,
	projectId,
	issueNumber,
}: IssueTarget) {
	const { t } = useLingui();
	const queryClient = useQueryClient();
	const detailKey = ["issue-detail", projectId, hostUrl, issueNumber];
	const mutationKey = ["setIssueAssignees", hostUrl, projectId, issueNumber];
	// A newer toggle still in flight owns the cache; this one must not undo it.
	const isOnlyPendingWrite = () => queryClient.isMutating({ mutationKey }) <= 1;

	const writeAssignees = (assignees: string[]) => {
		queryClient.setQueriesData<IssuesPageData>(
			{ queryKey: ISSUE_LIST_KEY },
			(page) => withIssueAssignees(page, { projectId, issueNumber }, assignees),
		);
		queryClient.setQueryData<IssueDetailData>(detailKey, (detail) =>
			detail ? { ...detail, assignees } : detail,
		);
	};

	return useMutation({
		mutationKey,
		mutationFn: (assignees: string[]) =>
			getHostServiceClientByUrl(hostUrl).github.setIssueAssignees.mutate({
				projectId,
				issueNumber,
				assignees,
			}),
		onMutate: async (assignees) => {
			await Promise.all([
				queryClient.cancelQueries({ queryKey: ISSUE_LIST_KEY }),
				queryClient.cancelQueries({ queryKey: detailKey }),
			]);
			const snapshot: [QueryKey, unknown][] = [
				...queryClient.getQueriesData({ queryKey: ISSUE_LIST_KEY }),
				[detailKey, queryClient.getQueryData(detailKey)],
			];
			writeAssignees(assignees);
			return { snapshot };
		},
		onError: (error, _assignees, context) => {
			if (isOnlyPendingWrite()) {
				for (const [key, data] of context?.snapshot ?? []) {
					queryClient.setQueryData(key, data);
				}
			}
			toast.error(
				isForbidden(error)
					? t({ message: "You can't assign issues in this repository" })
					: error.message,
			);
		},
		onSuccess: (assignees) => {
			if (isOnlyPendingWrite()) {
				writeAssignees(assignees.map((assignee) => assignee.login));
			}
			// The search index lags a write, so mark the list stale without
			// refetching it now over the fresh assignees.
			void queryClient.invalidateQueries({
				queryKey: ISSUE_LIST_KEY,
				refetchType: "none",
			});
			void queryClient.invalidateQueries({ queryKey: detailKey });
		},
	});
}
