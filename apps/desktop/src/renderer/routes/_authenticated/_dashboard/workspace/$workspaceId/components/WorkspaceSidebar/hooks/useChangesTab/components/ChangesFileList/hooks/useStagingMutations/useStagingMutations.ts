import { errorMessage } from "@dolphin/i18n/errors";
import { toast } from "@dolphin/ui/sonner";
import { workspaceTrpc } from "@dolphin/workspace-client";
import { useLingui } from "@lingui/react/macro";
import { useCallback } from "react";
import type { ChangesetFile } from "renderer/routes/_authenticated/_dashboard/workspace/$workspaceId/hooks/useChangeset";

export function useStagingMutations(workspaceId: string) {
	const { t } = useLingui();
	const utils = workspaceTrpc.useUtils();
	const invalidate = () => {
		void utils.git.getStatus.invalidate({ workspaceId });
		void utils.git.getDiff.invalidate({ workspaceId });
	};
	const { mutate: stage } = workspaceTrpc.git.stageFile.useMutation({
		onSuccess: invalidate,
		onError: (err) => {
			toast.error(t({ message: "Couldn't stage file" }), {
				description: errorMessage(err),
			});
		},
	});
	const { mutate: unstage } = workspaceTrpc.git.unstageFile.useMutation({
		onSuccess: invalidate,
		onError: (err) => {
			toast.error(t({ message: "Couldn't unstage file" }), {
				description: errorMessage(err),
			});
		},
	});

	const stageFile = useCallback(
		(file: ChangesetFile) =>
			stage({ workspaceId, filePath: file.path, oldPath: file.oldPath }),
		[stage, workspaceId],
	);
	const unstageFile = useCallback(
		(file: ChangesetFile) =>
			unstage({ workspaceId, filePath: file.path, oldPath: file.oldPath }),
		[unstage, workspaceId],
	);

	return { stageFile, unstageFile };
}
